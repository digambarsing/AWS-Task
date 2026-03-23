# Deployment Guide - AWS Billing Dashboard

Complete guide to deploying the MERN stack application to production.

## Pre-Deployment Checklist

- [ ] All code committed and tested
- [ ] Environment variables configured
- [ ] MongoDB backup strategy in place
- [ ] SSL/TLS certificates ready
- [ ] AWS credentials secure
- [ ] Domain name purchased
- [ ] CI/CD pipeline configured
- [ ] Monitoring setup planned
- [ ] Error logging configured
- [ ] Security audit completed

## Local Production Build

### Test Production Build Locally

```bash
# Build frontend
cd frontend
npm install
npm run build

# Build backend (verify dependencies)
cd ../backend
npm install

# Setup Python service
cd ../python-service
pip install -r requirements.txt
```

## Deployment Platforms

### Option 1: AWS EC2 Native Deployment

#### Setup Steps

1. **Launch EC2 Instance**
   - AMI: Ubuntu 22.04 LTS
   - Instance Type: t3.medium (minimum)
   - Storage: 30GB
   - Security Group: Allow ports 80, 443, 5000, 5001, 3000

2. **Install Dependencies**
   ```bash
   sudo apt update
   sudo apt install -y curl git
   
   # Install Node.js
   curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs
   
   # Install Python
   sudo apt install -y python3 python3-pip python3-venv
   
   # Install MongoDB
   wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
   sudo apt-get update
   sudo apt install -y mongodb-org
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

3. **Clone Repository**
   ```bash
   git clone <your-repo>
   cd aws-billing-dashboard
   ```

4. **Setup Backend**
   ```bash
   cd backend
   npm install
   
   # Create production .env
   cat > .env << EOF
   MONGODB_URI=mongodb://localhost:27017/aws-billing
   JWT_SECRET=your-secure-production-secret-here
   NODE_ENV=production
   PORT=5000
   PYTHON_SERVICE_URL=http://localhost:5001
   CORS_ORIGINS=https://yourdomain.com
   EOF
   ```

5. **Setup Python Service**
   ```bash
   cd ../python-service
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   
   # Create production .env
   cat > .env << EOF
   FLASK_ENV=production
   FLASK_APP=app.py
   PORT=5001
   AWS_REGION=us-east-1
   BACKEND_API_URL=http://localhost:5000
   EOF
   ```

6. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   npm run build
   # Build output in dist/ folder
   ```

7. **Setup Nginx Reverse Proxy**
   ```bash
   sudo apt install -y nginx
   sudo systemctl start nginx
   sudo systemctl enable nginx
   ```

   Create Nginx configuration:
   ```bash
   sudo nano /etc/nginx/sites-available/default
   ```

   Configuration:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com www.your-domain.com;

       # Frontend (built files)
       location / {
           root /home/ubuntu/aws-billing-dashboard/frontend/dist;
           try_files $uri $uri/ /index.html;
       }

       # Backend API
       location /api/ {
           proxy_pass http://localhost:5000/api/;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }

       # Python Service
       location /python/ {
           proxy_pass http://localhost:5001/;
           proxy_http_version 1.1;
           proxy_set_header Host $host;
       }
   }
   ```

   Test and restart:
   ```bash
   sudo nginx -t
   sudo systemctl restart nginx
   ```

7. **Setup SSL with Certbot**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### Option 2: Vercel (Frontend Only)

1. **Push code to GitHub**
   ```bash
   git push origin main
   ```

2. **Import project to Vercel**
   - Go to https://vercel.com/new
   - Select GitHub repository
   - Configure build settings:
     - Framework: Vite
     - Root Directory: frontend
     - Build Command: npm run build
     - Output Directory: dist

3. **Add Environment Variables**
   ```
   VITE_API_URL=https://your-api.com
   ```

4. **Deploy**
   - Automatic deployment on push to main

### Option 3: Heroku (Backend)

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   heroku login
   ```

2. **Create Heroku App**
   ```bash
   heroku create your-app-name
   ```

3. **Add MongoDB Atlas**
   ```bash
   # Create MongoDB Atlas cluster
   # Copy connection string
   heroku config:set MONGODB_URI=mongodb+srv://...
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set JWT_SECRET=production-secret
   heroku config:set PYTHON_SERVICE_URL=https://your-python-service.com
   ```

5. **Create Procfile**
   ```
   web: npm start
   ```

6. **Deploy**
   ```bash
   git push heroku main
   ```

### Option 4: Railway (Multi-service)

1. **Create Railway Project**
   - Go to https://railway.app
   - New Project → Deploy from GitHub

2. **Add Services**
   - Frontend (Vite)
   - Backend (Node)
   - Python Service (Python)
   - MongoDB (Database)

3. **Configure Each Service**
   - Set environment variables
   - Configure port mappings
   - Set resource limits

4. **Deploy**
   - Automatic deployment on push

### Option 5: AWS EC2 with PM2 Process Manager

1. **Install PM2**
   ```bash
   sudo npm install -g pm2
   ```

2. **Create PM2 Ecosystem File**
   ```bash
   cat > ecosystem.config.js << EOF
   module.exports = {
     apps: [
       {
         name: 'billing-backend',
         script: './backend/src/server.js',
         instances: 'max',
         exec_mode: 'cluster',
         env: {
           NODE_ENV: 'production',
           PORT: 5000
         }
       },
       {
         name: 'billing-python',
         script: './python-service/app.py',
         interpreter: 'python3',
         env: {
           FLASK_ENV: 'production',
           PORT: 5001
         }
       }
     ]
   };
   EOF
   ```

3. **Start Services with PM2**
   ```bash
   pm2 start ecosystem.config.js
   pm2 startup
   pm2 save
   ```

4. **View Logs**
   ```bash
   pm2 logs
   pm2 monit
   ```

## Production Environment Variables

### Backend (.env)
```
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/aws-billing
JWT_SECRET=your-secure-secret-key-min-32-chars-change-this
PORT=5000
PYTHON_SERVICE_URL=https://python-service.yourdomain.com
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Python Service (.env)
```
FLASK_ENV=production
FLASK_APP=app.py
PORT=5001
AWS_REGION=us-east-1
BACKEND_API_URL=https://your-api.yourdomain.com
LOG_LEVEL=INFO
```

### Frontend (.env)
```
VITE_API_URL=https://your-api.yourdomain.com
```

## Database Setup

### MongoDB Atlas (Recommended)

1. **Create Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free tier

2. **Create Cluster**
   - Cluster name: aws-billing-prod
   - Region: Choose closest to users
   - Backup: Enable daily backup

3. **Create Database User**
   - Username: app_user
   - Strong password
   - Database: aws-billing

4. **Whitelist IP Addresses**
   - Add production server IPs
   - Add 0.0.0.0/0 for development

5. **Get Connection String**
   ```
   mongodb+srv://app_user:password@cluster.mongodb.net/aws-billing
   ```

### Database Indexes

Create indexes for performance:

```javascript
// User collection
db.users.createIndex({ email: 1 }, { unique: true })

// BillingRecord collection
db.billingrecords.createIndex({ userId: 1, date: -1 })
db.billingrecords.createIndex({ accountId: 1, service: 1 })

// BillingAccount collection
db.billingaccounts.createIndex({ userId: 1 })
db.billingaccounts.createIndex({ accountId: 1 }, { unique: true })
```

## SSL/TLS Setup

### Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --nginx -d yourdomain.com

# Auto-renewal (automatic with systemd timer)
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

### AWS Certificate Manager

1. **Create Certificate**
   - AWS Console → ACM → Request Certificate
   - Add domain names
   - Validate via DNS or email

2. **Attach to ALB**
   - Create/update listeners
   - HTTPS port 443
   - Attach certificate

## Monitoring & Logging

### Application Monitoring

```bash
# Install PM2 (Process Manager)
npm install -g pm2

# Start services with PM2
pm2 start backend/src/server.js --name "billing-backend"
pm2 start python-service/app.py --name "billing-python"
pm2 save
pm2 startup

# View logs
pm2 logs
pm2 monit
```

### Error Tracking

```bash
# Install Sentry
npm install --save @sentry/node

# Configure in backend/src/server.js
import * as Sentry from "@sentry/node";
Sentry.init({
  dsn: "your-sentry-dsn",
  environment: "production"
});
```

### Log Aggregation

```bash
# Install Winston logger
npm install winston

# Configure centralized logging
# View logs in CloudWatch / ELK Stack
```

## Auto-Scaling Configuration

### AWS Auto Scaling with Application Load Balancer

1. **Create Auto Scaling Group**
   ```bash
   aws autoscaling create-auto-scaling-group \
     --auto-scaling-group-name billing-asg \
     --launch-configuration-name billing-lc \
     --min-size 1 \
     --max-size 3 \
     --desired-capacity 2
   ```

2. **Configure Scaling Policy**
   ```bash
   aws autoscaling put-scaling-policy \
     --auto-scaling-group-name billing-asg \
     --policy-name billing-scale-up \
     --policy-type TargetTrackingScaling \
     --target-tracking-configuration file://scaling-config.json
   ```

### PM2 Cluster Mode (Auto-restart)

```bash
# Restart all services on failure
pm2 start ecosystem.config.js --instances max

# Enable auto-restart on system boot
pm2 startup
pm2 save
```

## Backup & Recovery

### MongoDB Backup

```bash
# Backup database
mongodump \
  --uri="mongodb+srv://user:pass@cluster.mongodb.net/aws-billing" \
  --out=/backups/aws-billing-$(date +%Y%m%d)

# Restore from backup
mongorestore \
  --uri="mongodb+srv://user:pass@cluster.mongodb.net/aws-billing" \
  /backups/aws-billing-20240220
```

### Automated Backups

```bash
# Create backup script
cat > /home/ubuntu/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mongodump --uri="$MONGODB_URI" --out="$BACKUP_DIR/backup_$TIMESTAMP"
# Keep last 7 days
find $BACKUP_DIR -name "backup_*" -mtime +7 -exec rm -rf {} \;
EOF

# Add to crontab (daily at 2 AM)
0 2 * * * /home/ubuntu/backup.sh >> /var/log/backup.log 2>&1
```

## Security Hardening

### API Security
```bash
# Install rate limiter
npm install express-rate-limit

# Configure in backend
const rateLimit = require("express-rate-limit");
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use("/api/", limiter);
```

### CORS Configuration
```javascript
const cors = require('cors');
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(','),
  credentials: true
}));
```

### Environment Security
```bash
# Use AWS Secrets Manager
npm install aws-sdk

# Load secrets
const AWS = require('aws-sdk');
const secrets = new AWS.SecretsManager();
```

## Performance Optimization

### Frontend Optimization
```bash
# Enable gzip compression
sudo nano /etc/nginx/nginx.conf
# Add: gzip on;

# Set cache headers
location ~* \.(js|css)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

### Database Optimization
```javascript
// Add caching layer
const redis = require('redis');
const client = redis.createClient();

// Cache dashboard data for 1 hour
const CACHE_TTL = 3600;
```

### API Optimization
```javascript
// Implement pagination
router.get('/billing/dashboard', (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const page = parseInt(req.query.page) || 1;
  // ...
});
```

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Code reviewed and merged
- [ ] Database migrations tested
- [ ] Environment variables set
- [ ] SSL certificate ready
- [ ] Backup created

### Deployment
- [ ] Backend deployed
- [ ] Database migrations applied
- [ ] Python service deployed
- [ ] Frontend deployed
- [ ] DNS updated
- [ ] Services verified running

### Post-Deployment
- [ ] Health checks passing
- [ ] Error logs clean
- [ ] User-facing features working
- [ ] Admin notified
- [ ] Monitoring alerts configured
- [ ] Rollback plan documented

## Rollback Procedure

### If Deployment Fails

```bash
# Stop current deployment
docker-compose down

# Rollback to previous version
git checkout v1.0.0
docker-compose up -d

# Verify services
docker-compose ps
curl http://localhost:5000/api/health

# Notify team
```

## Support & Monitoring

### Setup Alerts

1. **AWS CloudWatch**
   - CPU > 80%
   - Memory > 90%
   - Error rate > 5%

2. **Uptime Monitoring**
   - Statuspage.io
   - Pingdom
   - UptimeRobot

3. **Error Tracking**
   - Sentry
   - Rollbar
   - Datadog

## Documentation

- **Runbook**: Document all procedures
- **Architecture Diagram**: Document system design
- **Incident Response**: Document incident procedures
- **Recovery Procedures**: Document recovery steps

## Cost Estimation (AWS)

| Service | Monthly Cost | Notes |
|---------|------------|-------|
| EC2 t3.medium | $30 | 1 instance |
| RDS (MongoDB) | $50 | Managed database |
| ALB | $22 | Load balancer |
| Data Transfer | $20 | Estimated |
| Backup Storage | $5 | 30 days |
| **Total** | **~$127** | Minimum viable |

---

**Last Updated**: 2024-02-21

For more information, see README.md and API_DOCUMENTATION.md

# AWS Billing Analytics Dashboard

A full-stack MERN application for monitoring and analyzing AWS costs with Boto3 integration for real-time data fetching.

## Architecture Overview

```
┌─────────────────┐
│  React Frontend │
│   (JavaScript)  │
└────────┬────────┘
         │ HTTP
         ▼
┌─────────────────────┐
│  Node.js Express    │
│  Backend API (port) │
└────────┬────────────┘
         │ HTTP
         ▼
┌─────────────────────┐      ┌──────────────────┐
│   MongoDB Database  │◄────►│ Python Flask     │
│                     │      │ Boto3 Service    │
└─────────────────────┘      │ (port 5001)      │
                             └──────────────────┘
                                     │ AWS
                                     ▼ APIs
```

## Project Structure

```
.
├── frontend/                    # React.js (JavaScript) - Port 3000
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   ├── pages/             # Page components
│   │   ├── App.jsx            # Main app component
│   │   ├── main.jsx           # Entry point
│   │   └── globals.css        # Global styles
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
│
├── backend/                    # Node.js Express - Port 5000
│   ├── src/
│   │   ├── config/            # Database config
│   │   ├── models/            # MongoDB schemas
│   │   ├── middleware/        # Auth middleware
│   │   ├── routes/            # API routes
│   │   └── server.js          # Express server
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
│
├── python-service/            # Python Flask - Port 5001
│   ├── app.py                # Flask application
│   ├── aws_service.py        # Boto3 AWS integration
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
│
├── docker-compose.yml         # Docker orchestration
└── README.md
```

## Features

### Dashboard
- **Cost Overview**: Real-time AWS billing summary with trends
- **Cost Charts**: Interactive charts showing daily cost patterns
- **Service Breakdown**: Pie charts showing cost by AWS service
- **Account Management**: Connect and manage multiple AWS accounts
- **Date Range Selection**: Filter data by 7, 30, or 90 days

### Backend Features
- JWT-based authentication
- User account management
- AWS account integration
- Billing data aggregation
- MongoDB data persistence

### Python Microservice Features
- AWS Cost Explorer API integration
- AWS Organizations API integration
- Real-time cost data fetching
- Billing records transformation
- Service cost breakdown

## Prerequisites

- Node.js 18+
- Python 3.11+
- MongoDB (local installation or MongoDB Atlas)
- AWS Credentials (for Boto3 integration)

## Setup Instructions

### 1. Environment Configuration

#### Backend (.env)
```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

```
MONGODB_URI=mongodb://localhost:27017/aws-billing
JWT_SECRET=your_secure_jwt_secret_here
NODE_ENV=development
PORT=5000
PYTHON_SERVICE_URL=http://localhost:5001
```

#### Python Service (.env)
```bash
cd ../python-service
cp .env.example .env
```

```
FLASK_ENV=development
FLASK_APP=app.py
PORT=5001
AWS_REGION=us-east-1
BACKEND_API_URL=http://localhost:5000
```

### 2. Manual Setup

#### Start MongoDB
```bash
# Using Docker
docker run -d -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password mongo:6.0

# Or use local MongoDB
mongod
```

#### Start Backend
```bash
cd backend
npm install
npm start
# API running on http://localhost:5000
```

#### Start Python Service
```bash
cd python-service
pip install -r requirements.txt
python app.py
# Service running on http://localhost:5001
```

#### Start Frontend
```bash
cd frontend
npm install
npm run dev
# App running on http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires token)

### Billing
- `GET /api/billing/dashboard` - Get dashboard data
- `POST /api/billing/sync` - Sync billing data from AWS
- `GET /api/billing/accounts` - Get connected accounts
- `POST /api/billing/accounts` - Add AWS account

### Python Service
- `GET /health` - Health check
- `POST /sync` - Sync billing data
- `GET /accounts` - Get AWS accounts
- `POST /cost-and-usage` - Get cost and usage data
- `POST /summary` - Get billing summary

## Database Models

### User Schema
```javascript
{
  email: String (unique),
  password: String (hashed),
  firstName: String,
  lastName: String,
  awsAccounts: [{
    accountId: String,
    accountName: String,
    accessKey: String,
    secretKey: String,
    isActive: Boolean
  }],
  preferences: {
    emailNotifications: Boolean,
    alertThreshold: Number
  }
}
```

### BillingRecord Schema
```javascript
{
  userId: ObjectId,
  accountId: String,
  date: Date,
  service: String,
  cost: Number,
  usageAmount: Number,
  usageUnit: String,
  region: String,
  rawData: Object
}
```

### BillingAccount Schema
```javascript
{
  userId: ObjectId,
  accountId: String,
  accountName: String,
  status: String ('active', 'syncing', 'error'),
  lastSyncDate: Date,
  totalCost: Number,
  estimatedMonthlyCost: Number,
  services: [{
    serviceName: String,
    cost: Number,
    percentage: Number
  }]
}
```

## AWS Configuration

### Setting Up Boto3 Credentials

1. Create AWS IAM User with permissions:
   - `ce:GetCostAndUsage`
   - `organizations:ListAccounts`
   - `organizations:DescribeOrganization`

2. Generate Access Keys and add to application

3. Pass credentials through the API or environment variables

### IAM Policy Example
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ce:GetCostAndUsage",
        "ce:GetCostForecast"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "organizations:ListAccounts",
        "organizations:DescribeOrganization"
      ],
      "Resource": "*"
    }
  ]
}
```

## Authentication Flow

1. User registers/logs in via frontend
2. Backend validates credentials and generates JWT
3. Token stored in localStorage (frontend)
4. Token sent in Authorization header for protected routes
5. Backend middleware validates token using JWT_SECRET

## Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Environment variable configuration
- MongoDB indexing for query performance
- CORS protection
- Input validation with express-validator

## Development

### Frontend Development
```bash
cd frontend
npm run dev
# Hot reload enabled with Vite
```

### Backend Development
```bash
cd backend
npm run dev
# Auto-restart with nodemon on file changes
```

### Python Development
```bash
cd python-service
pip install -r requirements.txt
python app.py
# Debug mode enabled
```

## Testing

### Test Account Credentials
```
Email: demo@example.com
Password: demo123
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running on port 27017
- Check MONGODB_URI in .env
- Verify credentials in connection string

### Python Service Not Connecting
- Ensure PYTHON_SERVICE_URL points to correct address
- Check Python service is running on port 5001
- Review Flask logs for errors

### JWT Token Issues
- Verify JWT_SECRET matches in .env
- Check token expiration
- Ensure Authorization header format: `Bearer <token>`

### CORS Errors
- Verify frontend and backend URLs in CORS config
- Check origins in Express middleware

## Performance Tips

1. Use MongoDB indexes for frequently queried fields
2. Implement caching for cost data (typically updates daily)
3. Batch AWS API calls to reduce cost
4. Use pagination for large result sets

## Future Enhancements

- [ ] Real-time cost alerts
- [ ] Cost forecasting with ML
- [ ] Budget tracking and anomaly detection
- [ ] Custom tagging and cost allocation
- [ ] Multi-currency support
- [ ] Export reports (PDF, CSV)
- [ ] Scheduled email reports
- [ ] Cost optimization recommendations

## Contributing

1. Create feature branch: `git checkout -b feature/xyz`
2. Commit changes: `git commit -am 'Add xyz'`
3. Push to branch: `git push origin feature/xyz`
4. Submit pull request

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:
- Check existing GitHub issues
- Create new issue with detailed description
- Include error logs and environment details

## Contact

For support and inquiries, reach out through:
- Email: support@example.com
- Issues: GitHub Issues
- Documentation: Check /docs folder

---

**Built with**: React.js, Node.js, Express, MongoDB, Python, Boto3, Tailwind CSS, Recharts

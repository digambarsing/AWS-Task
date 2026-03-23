# Quick Reference Card

## 🚀 Get Running in 5 Minutes

### Prerequisites Check
```bash
node --version  # Should be 18+
python --version  # Should be 3.11+
# MongoDB: local or MongoDB Atlas
```

### 4 Terminal Windows

**Window 1: MongoDB**
```bash
mongod  # or use MongoDB Atlas cloud
```

**Window 2: Backend**
```bash
cd backend
npm install
npm run seed
npm start
```

**Window 3: Python**
```bash
cd python-service
pip install -r requirements.txt
python app.py
```

**Window 4: Frontend**
```bash
cd frontend
npm install
npm run dev
```

### Access
```
Browser: http://localhost:3000
API: http://localhost:5000
Python: http://localhost:5001

Login: demo@example.com / demo123
```

---

## 📚 Documentation Files

| File | Purpose | Time |
|------|---------|------|
| START_HERE.md | Quick orientation | 2 min |
| QUICKSTART.md | Step-by-step setup | 5 min |
| README.md | Complete guide | 15 min |
| API_DOCUMENTATION.md | API reference | 10 min |
| DEPLOYMENT.md | Production setup | 20 min |
| PROJECT_SUMMARY.md | Architecture | 10 min |

---

## 🔧 Common Commands

### Frontend
```bash
cd frontend
npm install        # Install deps
npm run dev       # Development
npm run build     # Production build
npm run preview   # Preview build
```

### Backend
```bash
cd backend
npm install       # Install deps
npm start         # Production
npm run dev       # Development
npm run seed      # Load demo data
```

### Python
```bash
cd python-service
pip install -r requirements.txt  # Install
python app.py                   # Run
pip install --upgrade -r requirements.txt  # Update
```

### Database
```bash
# Check MongoDB running
mongosh  # Connect to local MongoDB

# MongoDB Atlas connection
# Use connection string from Atlas console
```

---

## 🔌 Ports

| Service | Port | URL |
|---------|------|-----|
| Frontend | 3000 | http://localhost:3000 |
| Backend | 5000 | http://localhost:5000 |
| Python | 5001 | http://localhost:5001 |
| MongoDB | 27017 | localhost:27017 |

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find what's using port
lsof -i :5000

# Kill process
kill -9 <PID>
```

### MongoDB Connection Error
```bash
# Check if running
ps aux | grep mongod

# Start MongoDB
brew services start mongodb-community  # macOS
sudo systemctl start mongodb           # Linux
```

### Module Not Found
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install

# Or for Python
pip install --force-reinstall -r requirements.txt
```

### Services Not Communicating
```bash
# Check all running
curl http://localhost:5000/api/health
curl http://localhost:5001/health

# Verify URLs in .env files
```

---

## 🔐 Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb://localhost:27017/aws-billing
JWT_SECRET=dev-secret-key-change-in-production
NODE_ENV=development
PORT=5000
PYTHON_SERVICE_URL=http://localhost:5001
```

### Python (.env)
```
FLASK_ENV=development
FLASK_APP=app.py
PORT=5001
AWS_REGION=us-east-1
BACKEND_API_URL=http://localhost:5000
```

---

## 🧪 Testing

### Demo Account
```
Email: demo@example.com
Password: demo123
```

### API Test
```bash
# Check backend alive
curl http://localhost:5000/api/health

# Check Python alive
curl http://localhost:5001/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"demo123"}'
```

---

## 📦 Project Structure

```
.
├── frontend/              # React app (Port 3000)
├── backend/               # Node API (Port 5000)
├── python-service/        # Flask + Boto3 (Port 5001)
├── START_HERE.md          # Read this first
├── QUICKSTART.md          # Setup guide
├── README.md              # Full documentation
├── API_DOCUMENTATION.md   # API reference
├── DEPLOYMENT.md          # Production guide
└── COMPLETION_STATUS.md   # Full project info
```

---

## 🚢 Deployment Quick Start

### Build for Production
```bash
# Frontend
cd frontend
npm run build  # Creates dist/

# Backend stays same
# Python stays same
```

### Deploy Options
- **AWS EC2**: SSH in, run commands
- **Vercel**: Push frontend code
- **Railway**: Connect GitHub, auto-deploy
- **Heroku**: Push backend code
- **VPS**: SSH, install, run

See DEPLOYMENT.md for detailed guides.

---

## 🔍 What's Included

✅ React.js frontend with 6 components
✅ Node.js/Express backend with 6 endpoints
✅ Python Flask service with Boto3
✅ MongoDB with 3 collections
✅ User authentication (JWT)
✅ Password hashing (bcryptjs)
✅ Demo data and test account
✅ 8 comprehensive guides
✅ Production deployment ready

---

## ⚡ Quick Fix Commands

```bash
# Hard reset everything
cd frontend && rm -rf node_modules && npm install
cd ../backend && rm -rf node_modules && npm install
cd ../python-service && pip install --force-reinstall -r requirements.txt

# Kill all services at once
pkill -f "node server" 2>/dev/null || true
pkill -f "python app" 2>/dev/null || true
pkill -f "mongod" 2>/dev/null || true

# Check everything running
curl http://localhost:3000
curl http://localhost:5000/api/health
curl http://localhost:5001/health
```

---

## 📖 Best Documentation

1. **First Time?** → START_HERE.md
2. **Setup Help?** → QUICKSTART.md
3. **How It Works?** → README.md
4. **Deploy?** → DEPLOYMENT.md
5. **API Reference?** → API_DOCUMENTATION.md
6. **Full Details?** → PROJECT_SUMMARY.md

---

## ✨ Key Features

Dashboard:
- Real-time AWS costs
- Cost trend charts
- Service breakdown
- Account management

Backend:
- User authentication
- Billing API
- JWT tokens
- Data validation

Python:
- Boto3 integration
- Cost Explorer API
- Multi-account support
- Real-time sync

---

## 🎯 Next Steps

1. Run the 4 commands above
2. Open http://localhost:3000
3. Login with demo account
4. Explore the dashboard
5. Read docs for next steps

---

**Status: Ready to Use** ✅
**Docker: Removed** ✅
**Documentation: Complete** ✅
**Demo Data: Included** ✅

**Enjoy!** 🚀

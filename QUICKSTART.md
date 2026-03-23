# Quick Start Guide - AWS Billing Dashboard

Get the application running in minutes!

## Setup Guide

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB (local installation or cloud service like MongoDB Atlas)
- 4 Terminal windows/tabs
- Git (optional)

### Terminal 1: MongoDB

**Option A: MongoDB Atlas (Cloud)**
1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/aws-billing`
4. Skip MongoDB startup - it's cloud-hosted

**Option B: Local MongoDB Installation**
```bash
# macOS with Homebrew
brew install mongodb-community
brew services start mongodb-community

# Ubuntu/Debian
sudo apt-get install -y mongodb
sudo systemctl start mongodb

# Windows
# Download from https://www.mongodb.com/try/download/community and install

# Verify MongoDB is running
mongosh
# You should see a connection prompt
```

### Terminal 2: Backend
```bash
cd backend

# Create .env file
# For local MongoDB:
cat > .env << EOF
MONGODB_URI=mongodb://localhost:27017/aws-billing
JWT_SECRET=dev-secret-key-change-in-production
NODE_ENV=development
PORT=5000
PYTHON_SERVICE_URL=http://localhost:5001
EOF

# For MongoDB Atlas (cloud), replace MONGODB_URI with:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aws-billing

# Install dependencies
npm install

# (Optional) Seed demo data
npm run seed

# Start backend
npm start

# Backend will run on http://localhost:5000
```

### Terminal 3: Python Service
```bash
cd python-service

# Create .env file
cat > .env << EOF
FLASK_ENV=development
FLASK_APP=app.py
PORT=5001
AWS_REGION=us-east-1
BACKEND_API_URL=http://localhost:5000
EOF

# Install and run
pip install -r requirements.txt
python app.py

# Service will run on http://localhost:5001
```

### Terminal 4: Frontend
```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev

# App will run on http://localhost:3000
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find process using port (example: 5000)
lsof -i :5000          # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Kill process
kill -9 <PID>          # macOS/Linux
taskkill /PID <PID> /F # Windows
```

### MongoDB Connection Failed
- **Local MongoDB**: Ensure `mongod` or `mongosh` is running
- **MongoDB Atlas**: Verify connection string in MONGODB_URI
- Check credentials in .env file
- Ensure IP whitelist includes your computer (for Atlas)

### Python Service Not Starting
```bash
# Ensure Python 3.11+
python --version

# Reinstall dependencies
pip install --upgrade -r requirements.txt

# Check Flask import
python -c "import flask; print(flask.__version__)"
```

### Frontend Shows Blank Page
- Check browser console for errors (F12)
- Ensure backend is running on port 5000
- Clear browser cache: Ctrl+Shift+Delete
- Check if API_URL environment variable is correct

### Services Not Communicating
- Verify all services are running
- Check URLs in .env files match actual ports
- Ensure CORS is enabled in backend (should be by default)

---

## Project Structure

```
frontend/        - React app (JavaScript)
backend/         - Node.js Express API
python-service/  - Python Flask microservice
```

## Demo Features

With the demo account, you can:
- View billing dashboard with sample data
- See cost trends over 30 days
- Check service breakdown (EC2, RDS, S3, etc.)
- View account information
- Test the full UI/UX

## Next Steps

### 1. Connect Real AWS Account
- Get AWS IAM credentials
- Add account through dashboard
- Sync actual billing data

### 2. Customize
- Edit colors in `frontend/src/globals.css`
- Add more services to track
- Customize alert thresholds

### 3. Deploy
- Build frontend: `cd frontend && npm run build`
- Deploy on your preferred platform
- Setup environment variables

---

## Key Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Start all services |
| `backend/src/server.js` | Backend entry point |
| `python-service/app.py` | Python service entry |
| `frontend/src/App.jsx` | Frontend root component |
| `backend/scripts/seedDb.js` | Initialize demo data |

---

## Useful Commands

```bash
# Check Node.js version
node --version

# Check Python version
python --version

# Access MongoDB shell
mongosh    # For local MongoDB
# For MongoDB Atlas, use connection string from Atlas dashboard

# Check if backend is running
curl http://localhost:5000/api/health

# Check if Python service is running
curl http://localhost:5001/health

# View backend logs (in Terminal 2)
# Logs appear in the terminal where npm start was run

# View Python service logs (in Terminal 3)
# Logs appear in the terminal where python app.py was run

# Seed demo data into database
cd backend
npm run seed

# Clear npm cache if having issues
npm cache clean --force

# Clear pip cache if having Python issues
pip cache purge
```

---

## Stopping Services

To stop all services gracefully:

```bash
# Press Ctrl+C in each terminal window to stop that service
# Or kill the process using the port:

# Frontend (port 3000)
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill

# Backend (port 5000)
lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill

# Python (port 5001)
lsof -i :5001 | grep LISTEN | awk '{print $2}' | xargs kill
```

---

## Support

**Documentation**: See `README.md` for detailed setup

**API Reference**: See `API_DOCUMENTATION.md` for all endpoints

**Issues**: Check troubleshooting section above

---

Enjoy monitoring your AWS costs! 🚀

# API Documentation

Complete API reference for AWS Billing Dashboard

## Base URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Python Service**: http://localhost:5001

---

## Authentication API

### Register User
**POST** `/api/auth/register`

Creates a new user account.

**Request Body**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201)**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

**Errors**
- `400 Bad Request` - Invalid input
- `409 Conflict` - User already exists

---

### Login
**POST** `/api/auth/login`

Authenticate user and get JWT token.

**Request Body**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200)**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

**Errors**
- `400 Bad Request` - Missing fields
- `401 Unauthorized` - Invalid credentials

---

### Get Current User
**GET** `/api/auth/me`

Get authenticated user details.

**Headers**
```
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "awsAccounts": [],
  "preferences": {
    "emailNotifications": true,
    "alertThreshold": 1000
  }
}
```

**Errors**
- `401 Unauthorized` - Invalid or missing token

---

## Billing API

### Get Dashboard Data
**GET** `/api/billing/dashboard`

Retrieve aggregated billing data for dashboard.

**Query Parameters**
- `range` (optional): `7days`, `30days`, `90days` (default: `30days`)

**Headers**
```
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "totalCost": 1500.50,
  "avgDailyCost": 50.02,
  "estimatedMonthly": 1500.60,
  "costChange": 12.5,
  "dailyChange": 8.3,
  "monthlyChange": 15.2,
  "trendChange": 3.5,
  "costHistory": [
    {
      "date": "2024-02-20",
      "cost": 45.50
    },
    {
      "date": "2024-02-21",
      "cost": 52.30
    }
  ],
  "serviceBreakdown": [
    {
      "name": "EC2",
      "value": 600.00
    },
    {
      "name": "RDS",
      "value": 450.00
    },
    {
      "name": "S3",
      "value": 225.00
    }
  ],
  "accounts": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "Production Account",
      "accountId": "123456789012",
      "currentCost": 1500.50,
      "status": "active"
    }
  ]
}
```

**Errors**
- `401 Unauthorized` - Invalid token
- `500 Internal Server Error` - Database error

---

### Get Accounts
**GET** `/api/billing/accounts`

List all connected AWS accounts.

**Headers**
```
Authorization: Bearer <token>
```

**Response (200)**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "accountId": "123456789012",
    "accountName": "Production Account",
    "status": "active",
    "totalCost": 1500.50,
    "estimatedMonthlyCost": 4500.00,
    "services": [
      {
        "serviceName": "EC2",
        "cost": 600.00,
        "percentage": 40
      }
    ]
  }
]
```

---

### Add AWS Account
**POST** `/api/billing/accounts`

Connect a new AWS account for billing tracking.

**Headers**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**
```json
{
  "accountId": "123456789012",
  "accountName": "Production Account",
  "accessKey": "AKIAIOSFODNN7EXAMPLE",
  "secretKey": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
}
```

**Response (201)**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "accountId": "123456789012",
  "accountName": "Production Account",
  "status": "syncing",
  "totalCost": 0,
  "estimatedMonthlyCost": 0,
  "services": []
}
```

**Errors**
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Invalid token

---

### Sync Billing Data
**POST** `/api/billing/sync`

Trigger sync from AWS Cost Explorer to database.

**Headers**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**
```json
{
  "accountId": "123456789012"
}
```

**Response (200)**
```json
{
  "success": true,
  "message": "Sync completed",
  "recordsProcessed": 450
}
```

**Errors**
- `401 Unauthorized` - Invalid token
- `500 Internal Server Error` - Sync failed

---

## Python Microservice API

### Health Check
**GET** `/health`

Check if Python service is running.

**Response (200)**
```json
{
  "status": "Python microservice is running"
}
```

---

### Sync Billing Data
**POST** `/sync`

Fetch billing data from AWS and return records.

**Request Body**
```json
{
  "accountId": "123456789012",
  "userId": "507f1f77bcf86cd799439011",
  "accessKey": "AKIAIOSFODNN7EXAMPLE",
  "secretKey": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
}
```

**Response (200)**
```json
{
  "success": true,
  "records": [
    {
      "date": "2024-02-20",
      "service": "EC2",
      "region": "us-east-1",
      "cost": 45.50,
      "usageAmount": 730
    }
  ],
  "message": "Successfully synced 450 billing records"
}
```

---

### Get AWS Accounts
**GET** `/accounts`

List accounts from AWS Organizations.

**Query Parameters**
- `accessKey` - AWS access key
- `secretKey` - AWS secret key

**Response (200)**
```json
{
  "success": true,
  "accounts": [
    {
      "accountId": "123456789012",
      "accountName": "Production",
      "email": "prod@example.com",
      "status": "ACTIVE"
    }
  ]
}
```

---

### Get Cost and Usage
**POST** `/cost-and-usage`

Fetch cost and usage data from AWS Cost Explorer.

**Request Body**
```json
{
  "daysBack": 30,
  "accessKey": "AKIAIOSFODNN7EXAMPLE",
  "secretKey": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
}
```

**Response (200)**
```json
{
  "success": true,
  "data": {
    "daily_costs": [
      {
        "date": "2024-02-20",
        "cost": 45.50
      }
    ],
    "services": {
      "EC2": 600.00,
      "RDS": 450.00
    },
    "total_cost": 1500.50
  }
}
```

---

### Get Summary
**POST** `/summary`

Get billing summary for a period.

**Request Body**
```json
{
  "daysBack": 30,
  "accessKey": "AKIAIOSFODNN7EXAMPLE",
  "secretKey": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
}
```

**Response (200)**
```json
{
  "success": true,
  "summary": {
    "totalCost": 1500.50,
    "avgDailyCost": 50.02,
    "estimatedMonthly": 1500.60,
    "services": {
      "EC2": 600.00,
      "RDS": 450.00
    },
    "recordCount": 450
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "errors": [
    {
      "param": "email",
      "msg": "Invalid email"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid token"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Token is obtained from login/register endpoints and stored in localStorage.

---

## Rate Limiting

Currently no rate limiting implemented. Plan for production:
- 100 requests per minute per user
- 10 requests per minute for auth endpoints

---

## Pagination

Currently not implemented. Future enhancement:
- Add limit and offset parameters
- Default limit: 20 items
- Maximum limit: 100 items

---

## Examples

### Complete Login Flow
```bash
# 1. Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'

# Response: { "token": "...", "user": {...} }

# 2. Use token to get dashboard data
curl -X GET "http://localhost:5000/api/billing/dashboard?range=30days" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Response: { "totalCost": 1500.50, ... }
```

### Complete AWS Sync Flow
```bash
# 1. Add AWS account
curl -X POST http://localhost:5000/api/billing/accounts \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "accountId": "123456789012",
    "accountName": "Production",
    "accessKey": "AKIAIOSFODNN7EXAMPLE",
    "secretKey": "wJalrXUtnFEMI/..."
  }'

# 2. Trigger sync
curl -X POST http://localhost:5000/api/billing/sync \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"accountId": "123456789012"}'

# 3. Get updated dashboard
curl -X GET http://localhost:5000/api/billing/dashboard \
  -H "Authorization: Bearer <token>"
```

---

**Last Updated**: 2024-02-21

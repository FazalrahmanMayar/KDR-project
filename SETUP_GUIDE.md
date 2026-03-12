# Complete Guide to Running the RBAC Backend

This guide provides step-by-step instructions for setting up and running the Node.js backend with Express.js and MongoDB.

---

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (local or cloud instance) - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **Postman** (for API testing) - [Download](https://www.postman.com/downloads/)

---

## Step 1: Install Dependencies

Navigate to the project directory and install all required dependencies:

```bash
cd c:/Users/Aryan Soft/Desktop/backend-rbac
npm install
```

This command reads [`package.json`](package.json:1) and installs:
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `jsonwebtoken` - JWT authentication
- `bcryptjs` - Password hashing
- `cors` - Cross-Origin Resource Sharing
- `dotenv` - Environment variable management

---

## Step 2: Configure the `.env` File

The project already has a `.env` file configured. Here's what each variable means:

| Variable | Value | Description |
|----------|-------|-------------|
| `PORT` | `5000` | Server port number |
| `NODE_ENV` | `development` | Environment mode |
| `MONGODB_URI` | `mongodb://localhost:27017/rbac_db` | MongoDB connection string |
| `JWT_SECRET` | `your-super-secret-jwt-key-change-in-production` | Secret key for JWT tokens |
| `JWT_EXPIRES_IN` | `24h` | Token expiration time |

### For Production, update these values:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# MongoDB Connection
MONGODB_URI=mongodb://username:password@localhost:27017/rbac_db

# JWT Configuration
JWT_SECRET=your-very-long-random-secret-key
JWT_EXPIRES_IN=1h
```

> **Security Note:** Never commit your `.env` file to version control. The project includes `.env` in `.gitignore` by default.

---

## Step 3: Start MongoDB

### Option A: Local MongoDB

If you have MongoDB installed locally, start the MongoDB service:

**Windows (using MongoDB Service):**
```bash
net start MongoDB
```

**Or run MongoDB manually:**
```bash
mongod
```

### Option B: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string (replace `<password>` with your database user password)
4. Update `MONGODB_URI` in `.env`

---

## Step 4: Start the Server

Use one of the following npm scripts:

### Development Mode (with auto-restart on file changes):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

Both scripts are defined in [`package.json`](package.json:6):
```json
"scripts": {
  "start": "node src/server.js",
  "dev": "node --watch src/server.js"
}
```

---

## Step 5: Verify the Server is Running

### Check Server Output

When the server starts successfully, you should see:

```
Server running on port 5000
Environment: development
MongoDB Connected: localhost
Admin user created: admin@example.com / admin123
RBAC Backend is ready!
```

### Test the Health Endpoint

Open your browser or use curl:

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-03-09T07:30:52.145Z",
  "environment": "development"
}
```

---

## Step 6: Test API Endpoints with Postman

### Available Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|--------------|---------------|
| GET | `/health` | Server health check | No |
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login user | No |
| GET | `/api/users` | Get all users | Yes |
| GET | `/api/users/:id` | Get user by ID | Yes |
| PUT | `/api/users/:id` | Update user | Yes |
| DELETE | `/api/users/:id` | Delete user | Yes |

### Step-by-Step Postman Testing

#### 1. Login as Admin (Get JWT Token)

- **Method:** POST
- **URL:** `http://localhost:5000/auth/login`
- **Body (JSON):**
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```
- **Response:** You'll receive a JWT token

#### 2. Use the Token for Protected Routes

- Go to the **Headers** tab in Postman
- Add a new header:
  - **Key:** `Authorization`
  - **Value:** `Bearer YOUR_JWT_TOKEN_HERE`

#### 3. Test Protected Endpoint

- **Method:** GET
- **URL:** `http://localhost:5000/api/users`
- **Headers:** Include the Authorization header from step 2

---

## Common Errors and Fixes

### Error 1: Port Already in Use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Cause:** Another process is using port 5000.

**Fix:**

1. Find the process using the port:
```bash
netstat -ano | findstr :5000
```

2. Kill the process (replace `PID` with the process ID):
```bash
taskkill /PID PID /F
```

Or change the port in `.env`:
```env
PORT=5001
```

---

### Error 2: MongoDB Connection Error

**Error:**
```
Error: MongoNetworkError: connect ECONNREFUSED 127.0.0.1:27017
```

**Cause:** MongoDB is not running or the connection string is wrong.

**Fix:**

1. Ensure MongoDB is running:
```bash
net start MongoDB
```

2. Verify `MONGODB_URI` in `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/rbac_db
```

3. For MongoDB Atlas, ensure your IP is whitelisted in the Atlas dashboard.

---

### Error 3: Missing Dependencies

**Error:**
```
Error: Cannot find module 'express'
```

**Cause:** Dependencies not installed.

**Fix:**

```bash
npm install
```

If the issue persists, delete `node_modules` and reinstall:

```bash
rmdir /s /node_modules
npm install
```

---

### Error 4: JWT Token Issues

**Error:**
```
JsonWebTokenError: jwt must be provided
```

**Cause:** Missing or invalid JWT token in the Authorization header.

**Fix:**

1. Ensure you're including the token in the request:
```
Authorization: Bearer YOUR_TOKEN_HERE
```

2. Token has not expired - re-login to get a new token.

---

### Error 5: CORS Error

**Error:**
```
Access to fetch at 'http://localhost:5000' from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Fix:**

The project already includes CORS middleware. If you need to allow specific origins, modify [`src/server.js`](src/server.js:13):

```javascript
app.use(cors({
  origin: 'http://localhost:3000' // Replace with your frontend URL
}));
```

---

## Quick Reference Commands

```bash
# Install dependencies
npm install

# Start in development mode
npm run dev

# Start in production mode
npm start

# Check if port is in use
netstat -ano | findstr :5000

# Kill process on port
taskkill /PID <PID> /F

# Start MongoDB (Windows)
net start MongoDB

# Test health endpoint
curl http://localhost:5000/health
```

---

## Project Structure

```
backend-rbac/
├── .env                    # Environment variables
├── package.json            # Project dependencies
├── README.md               # Project documentation
└── src/
    ├── server.js           # Main server file
    ├── config/
    │   └── db.js           # MongoDB connection
    ├── models/
    │   └── User.js         # User model
    ├── routes/
    │   ├── auth.js         # Authentication routes
    │   ├── user.js         # User routes
    │   └── userRoutes.js   # API user routes
    ├── controllers/
    │   └── userController.js
    └── middleware/
        ├── authMiddleware.js
        └── permissionMiddleware.js
```

---

## Default Admin Credentials

After starting the server for the first time, an admin user is automatically created:

- **Email:** admin@example.com
- **Password:** admin123

> **Security Note:** Change the default admin password in production!

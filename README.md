# Backend RBAC - Node.js + Express + MongoDB

A Role-Based Access Control (RBAC) backend API with JWT authentication built with Node.js, Express, and MongoDB.

## Features

- JWT-based authentication
- Role-Based Access Control (RBAC) with permissions
- User management with different roles
- Protected routes with middleware

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- cors for cross-origin requests

## Project Structure

```
backend-rbac/
├── src/
│   ├── config/
│   │   └── db.js           # Database connection
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT authentication
│   │   └── permissionMiddleware.js # RBAC permissions
│   ├── models/
│   │   └── User.js         # User schema with roles
│   ├── routes/
│   │   ├── auth.js        # Authentication routes
│   │   └── user.js        # User management routes
│   └── server.js          # Main server file
├── .env                   # Environment variables
├── package.json
└── README.md
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/rbac_db
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h
```

3. Start MongoDB and run the server:
```bash
npm start
```

## Default Admin Account

The server seeds an admin user on first run:
- **Email:** admin@example.com
- **Password:** admin123

## API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check - server status |
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login and get JWT token |

### Protected Endpoints (Require JWT)

| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| GET | `/auth/me` | Get current user info | Any authenticated |
| POST | `/auth/logout` | Logout user | Any authenticated |
| GET | `/users` | Get all users | Admin only |
| GET | `/users/:id` | Get user by ID | Admin, Manager, or own profile |
| PUT | `/users/:id` | Update user | Admin or own profile |
| DELETE | `/users/:id` | Delete user | Admin only |

## Roles & Permissions

### Roles

- **Admin** - Full access to all resources
- **Manager** - Can manage users and resources
- **User** - Can read/write own resources
- **Guest** - Read-only access

### Permissions

| Permission | Description |
|------------|-------------|
| `read:users` | Can view users |
| `write:users` | Can create/update users |
| `delete:users` | Can delete users |
| `read:roles` | Can view roles |
| `write:roles` | Can modify roles |
| `read:resources` | Can view resources |
| `write:resources` | Can create/update resources |
| `delete:resources` | Can delete resources |

## Postman Testing

### 1. Health Check
```
GET http://localhost:3000/health
```

### 2. Register a User
```
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "johndoe@example.com",
  "password": "password123",
  "role": "user"
}
```

### 3. Login
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Response includes JWT token:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1...",
    "user": {
      "id": "...",
      "username": "admin",
      "email": "admin@example.com",
      "role": "admin",
      "permissions": [...]
    }
  }
}
```

### 4. Get Current User (/me)
```
GET http://localhost:3000/auth/me
Headers:
  Authorization: Bearer <YOUR_JWT_TOKEN>
```

### 5. Get All Users (Admin only)
```
GET http://localhost:3000/users
Headers:
  Authorization: Bearer <ADMIN_JWT_TOKEN>
```

## RBAC Middleware Usage

### Check Role
```javascript
const { checkRole } = require('./middleware/permissionMiddleware');

router.get('/admin-only', checkRole('admin'), (req, res) => {
  res.json({ message: 'Admin only route' });
});
```

### Check Permission
```javascript
const { checkPermission } = require('./middleware/permissionMiddleware');

router.get('/users', checkPermission('read:users'), (req, res) => {
  res.json({ message: 'Users list' });
});
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment | development |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/rbac_db |
| JWT_SECRET | JWT signing secret | - |
| JWT_EXPIRES_IN | Token expiration time | 24h |

## License

MIT

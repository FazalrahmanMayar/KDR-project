# Complete CRUD Operations Guide for User Management

Base URL: `http://localhost:5001`

---

## Overview

This guide explains how to perform **Create, Read, Update, and Delete (CRUD)** operations on users in our RBAC backend system.

### Prerequisites
- Node.js & Express.js server running
- MongoDB database connected
- Understanding of JWT authentication

---

## Step 1: Authentication - Get JWT Token

Before performing any CRUD operation (except registration), you need a JWT token.

### POST /api/auth/login

**Request:**
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "admin",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin",
      "isActive": true,
      "permissions": ["read:users", "write:users", "delete:users", ...]
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYwNzJmMTMzNTBlMzVlYiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTY0OD"
  }
}
```

**Save this token** - you'll use it in the `Authorization` header for all protected requests.

---

## Step 2: Create User

### POST /api/auth/register

Create a new user account in the system.

### Required Fields:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| username | String | Yes | Unique username (3-30 chars) |
| name | String | Yes | Full name (2-50 chars) |
| email | String | Yes | Valid email address |
| password | String | Yes | Password (min 6 chars) |
| role | String | No | Role: admin, manager, user, guest |

### Example Request:

```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "user"
  }'
```

**Request Body:**
```json
{
  "username": "johndoe",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}
```

### Success Response (201 Created):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439012",
      "username": "johndoe",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "permissions": ["read:users", "write:users", "read:resources", "write:resources"]
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### What Happens in the Backend:

1. **Request received** - Express parses JSON body
2. **Validation** - Check if required fields exist
3. **Duplicate check** - Query MongoDB for existing email/username
4. **Password hashing** - bcrypt hashes the password (10 salt rounds)
5. **User creation** - Mongoose creates new document in `users` collection
6. **JWT generation** - Create signed token with user ID
7. **Response** - Return user data (without password) and token

---

## Step 3: Read User

### GET /api/users/:id

Retrieve a specific user by their unique MongoDB ID.

### How the ID Parameter Works:
- Replace `:id` with the actual user's MongoDB ObjectId
- Example: `/api/users/507f1f77bcf86cd799439012`

### Required Headers:
```
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Example Request:

```bash
curl -X GET http://localhost:5001/api/users/507f1f77bcf86cd799439012 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Success Response (200 OK):
```json
{
  "success": true,
  "message": "User retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "username": "johndoe",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Error Response (404 Not Found):
```json
{
  "success": false,
  "message": "User not found"
}
```

---

## Step 4: Update User

### PUT /api/users/:id

Update user information such as name, email, role, or password.

### Example Request Body:

```bash
curl -X PUT http://localhost:5001/api/users/507f1f77bcf86cd799439012 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "John Smith",
    "email": "johnsmith@example.com"
  }'
```

**Request Body (only include fields to update):**
```json
{
  "name": "John Smith",
  "email": "johnsmith@example.com"
}
```

### Available Update Fields:

| Field | Description |
|-------|-------------|
| name | User's full name |
| email | User's email address |
| role | User's role (admin, manager, user, guest) |
| password | User's new password |

### Success Response (200 OK):
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "username": "johndoe",
    "name": "John Smith",
    "email": "johnsmith@example.com",
    "role": "user",
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### RBAC Rules:

| User Role | Can Update Own Profile | Can Update Other Users | Can Change Roles |
|-----------|------------------------|------------------------|------------------|
| admin | ✅ Yes | ✅ Yes | ✅ Yes |
| manager | ✅ Yes | ✅ Yes | ❌ No |
| user | ✅ Yes | ❌ No | ❌ No |
| guest | ❌ No | ❌ No | ❌ No |

> **Note:** The current implementation allows any authenticated user to update their own profile. Role-based restrictions can be added using the `checkRole` or `checkPermission` middleware.

---

## Step 5: Delete User

### DELETE /api/users/:id

Delete a user from the system. **This action is irreversible.**

### Required Authorization:
- JWT Token in Authorization header
- **Admin role required**

### Example Request:

```bash
curl -X DELETE http://localhost:5001/api/users/507f1f77bcf86cd799439012 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Success Response (200 OK):
```json
{
  "success": true,
  "message": "User deleted successfully",
  "data": {}
}
```

### Error Response (403 Forbidden - Not Admin):
```json
{
  "success": false,
  "message": "Role 'user' is not authorized to access this route"
}
```

### Error Response (404 Not Found):
```json
{
  "success": false,
  "message": "User not found"
}
```

---

## Complete CRUD Flow

### Step-by-Step Flow:

```
┌─────────────────────────────────────────────────────────────────┐
│                    COMPLETE CRUD FLOW                           │
└─────────────────────────────────────────────────────────────────┘

1. REGISTER NEW USER
   ┌──────────────────────────────────────┐
   │ POST /api/auth/register              │
   │ Body: {username, name, email, pwd}   │
   └──────────────┬───────────────────────┘
                  │
                  ▼
2. LOGIN (GET TOKEN)
   ┌──────────────────────────────────────┐
   │ POST /api/auth/login                 │
   │ Body: {email, password}              │
   │ Response: {token}                    │
   └──────────────┬───────────────────────┘
                  │
                  ▼
3. AUTHENTICATED REQUESTS
   ┌──────────────────────────────────────┐
   │ Header: Authorization: Bearer <token>│
   └──────────────┬───────────────────────┘
                  │
        ┌─────────┼─────────┐
        ▼         ▼         ▼
     GET       PUT      DELETE
   /users   /users    /users
   /:id      /:id       /:id
```

### Complete Example Using cURL:

```bash
# Step 1: Register a new user
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "janedoe",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "password123",
    "role": "user"
  }'

# Step 2: Login to get token
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'

# Step 3: Read user (replace :id with actual ID)
curl -X GET http://localhost:5001/api/users/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer YOUR_TOKEN"

# Step 4: Update user
curl -X PUT http://localhost:5001/api/users/507f1f77bcf86cd799439012 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name": "Jane Smith"}'

# Step 5: Delete user (Admin only)
curl -X DELETE http://localhost:5001/api/users/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Quick Reference Table

| Operation | Method | Endpoint | Auth Required | Admin Only |
|-----------|--------|----------|---------------|-------------|
| Register | POST | /api/auth/register | ❌ No | - |
| Login | POST | /api/auth/login | ❌ No | - |
| Get All Users | GET | /api/users | ✅ Yes | ✅ Yes |
| Get User by ID | GET | /api/users/:id | ✅ Yes | ❌ No |
| Update User | PUT | /api/users/:id | ✅ Yes | ❌ No |
| Delete User | DELETE | /api/users/:id | ✅ Yes | ✅ Yes |
| Get Current User | GET | /api/auth/me | ✅ Yes | ❌ No |

---

## Using JWT Token in Headers

Include the token in every authenticated request:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYwNzJmMTMzNTBlMzVlYiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTY0OD...
```

**In JavaScript (Fetch API):**
```javascript
fetch('http://localhost:5001/api/users', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${yourToken}`
  }
})
```

**In JavaScript (Axios):**
```javascript
axios.get('http://localhost:5001/api/users', {
  headers: {
    'Authorization': `Bearer ${yourToken}`
  }
})
```

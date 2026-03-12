# RBAC Backend API Documentation

Base URL: `http://localhost:5000`

---

## Table of Contents

1. [Authentication](#authentication)
   - [Register](#1-post-apiauthregister)
   - [Login](#2-post-apiauthlogin)
   - [Get Current User](#3-get-apiauthme)
2. [Users](#users)
   - [Get All Users](#4-get-apiusers)
   - [Get User by ID](#5-get-apiusersid)
   - [Delete User](#6-delete-apiusersid)
3. [Health Check](#health-check)
   - [Health Status](#7-get-health)

---

## Authentication

### 1. POST /api/auth/register

Create a new user account.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| username | String | Yes | Unique username (3-30 chars) |
| name | String | Yes | Full name (2-50 chars) |
| email | String | Yes | Valid email address |
| password | String | Yes | Password (min 6 chars) |
| role | String | No | Role: admin, manager, user, guest (default: user) |

**Headers:**
```
Content-Type: application/json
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

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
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

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "User already exists with this email or username"
}
```

**Authentication Required:** No

---

### 2. POST /api/auth/login

Authenticate user and return JWT token.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | String | Yes | User's email address |
| password | String | Yes | User's password |

**Headers:**
```
Content-Type: application/json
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
      "permissions": ["read:users", "write:users", "delete:users", "read:roles", "write:roles", "read:resources", "write:resources", "delete:resources"]
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

**Authentication Required:** No

---

### 3. GET /api/auth/me

Get current logged-in user information.

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "admin",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin",
      "isActive": true,
      "permissions": ["read:users", "write:users", "delete:users", "read:roles", "write:roles", "read:resources", "write:resources", "delete:resources"],
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

**Authentication Required:** Yes (JWT Token)

---

## Users

### 4. GET /api/users

Get list of all users (Admin only).

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "username": "admin",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin",
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "username": "johndoe",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "createdAt": "2024-01-16T14:20:00.000Z"
    }
  ],
  "count": 2
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

**Error Response (403 Forbidden):**
```json
{
  "success": false,
  "message": "Role 'user' is not authorized to access this route"
}
```

**Authentication Required:** Yes (JWT Token + Admin Role)

---

### 5. GET /api/users/:id

Get a single user by ID.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | String | User's unique MongoDB ID |

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "User retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "admin",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "User not found"
}
```

**Authentication Required:** Yes (JWT Token)

---

### 6. DELETE /api/users/:id

Delete a user (Admin only).

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | String | User's unique MongoDB ID |

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "User deleted successfully",
  "data": {}
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "User not found"
}
```

**Error Response (403 Forbidden):**
```json
{
  "success": false,
  "message": "Role 'user' is not authorized to access this route"
}
```

**Authentication Required:** Yes (JWT Token + Admin Role)

---

## Health Check

### 7. GET /health

Check server health status.

**Headers:**
```
Content-Type: application/json
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Server is healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "environment": "development"
}
```

**Authentication Required:** No

---

## Role Permissions

| Role | Permissions |
|------|-------------|
| **admin** | read:users, write:users, delete:users, read:roles, write:roles, read:resources, write:resources, delete:resources |
| **manager** | read:users, write:users, read:resources, write:resources |
| **user** | read:users, write:users, read:resources, write:resources |
| **guest** | read:resources |

---

## Default Admin User

The system automatically seeds an admin user on first run:

| Field | Value |
|-------|-------|
| Email | admin@example.com |
| Password | admin123 |
| Role | admin |

---

## Error Response Format

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error


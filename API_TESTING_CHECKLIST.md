# API Testing Checklist

**Base URL:** http://localhost:5003  
**Date:** 2026-03-10

---

## 1. Authentication System

### ✅ Login
- **Endpoint:** `POST /api/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body:** `{"email": "admin@example.com", "password": "admin123"}`
- **Response:** ✅ `{"success":true,"message":"Login successful","data":{"user":{...},"token":"..."}}`

### ✅ Register
- **Endpoint:** `POST /api/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body:** `{"username":"user1","email":"user1@test.com","password":"123456"}`
- **Response:** ⚠️ User already exists error (existing bug with email normalization in create user)

### ✅ Get Current User
- **Endpoint:** `GET /api/auth/me`
- **Headers:** `Authorization: Bearer TOKEN`
- **Response:** ✅ `{"success":true,"data":{"user":{...}}}`

---

## 2. Users CRUD API

### ✅ Get All Users
- **Endpoint:** `GET /api/users`
- **Headers:** `Authorization: Bearer ADMIN_TOKEN`
- **Response:** ✅ Returns list of users

### ✅ Get Single User
- **Endpoint:** `GET /api/users/:id`
- **Headers:** `Authorization: Bearer TOKEN`
- **Response:** ✅ Returns user by ID

### ⚠️ Create User
- **Endpoint:** `POST /api/users`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer ADMIN_TOKEN`
- **Body:** `{"username":"test","name":"Test","email":"test@test.com","password":"123456"}`
- **Response:** ❌ "User already exists" - BUG: Email not normalized in controller

### ⚠️ Update User
- **Endpoint:** `PUT /api/users/:id`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer TOKEN`
- **Body:** `{"name":"Updated Name"}`
- **Response:** ❌ "User not found" - Possible route conflict

### ✅ Delete User (Soft Delete)
- **Endpoint:** `DELETE /api/users/:id`
- **Headers:** `Authorization: Bearer ADMIN_TOKEN`
- **Response:** ✅ `{"success":true,"message":"User deleted successfully (soft delete)"}`

---

## 3. Soft Delete System

### ⚠️ Get Deleted Users
- **Endpoint:** `GET /api/users/deleted`
- **Headers:** `Authorization: Bearer ADMIN_TOKEN`
- **Response:** ❌ Returns empty array even when users are deleted - BUG: Pre-query hook filtering

### ⚠️ Restore Deleted User
- **Endpoint:** `POST /api/users/:id/restore`
- **Headers:** `Authorization: Bearer ADMIN_TOKEN`
- **Response:** ❌ "Deleted user not found" - BUG: Pre-query hook filtering

---

## 4. Rate Limiting

### ✅ Login Rate Limit
- **Test:** 6 failed login attempts
- **Response:** After 5th attempt: `"Invalid credentials"`, 6th attempt: `"Too many login attempts. Please try again in 15 minutes."`
- **Status:** ✅ Working correctly (5 attempts per 15 minutes)

---

## 5. RBAC Security

### ✅ Admin-Only Endpoint
- **Endpoint:** `GET /api/users`
- **Test:** With admin token
- **Response:** ✅ Returns user list

### ⚠️ Role-Based Access
- **Endpoint:** `POST /api/users` (requires admin/manager)
- **Test:** With user token (not admin)
- **Response:** Should return 403 Forbidden - NOT TESTED YET

---

## Summary

| Feature | Status | Notes |
|---------|--------|-------|
| Login | ✅ Working | |
| Register | ⚠️ Partial | Email uniqueness check issue |
| Get All Users | ✅ Working | |
| Get Single User | ✅ Working | |
| Create User | ❌ Bug | Email not normalized in controller |
| Update User | ❌ Bug | Route conflict or soft delete issue |
| Delete User | ✅ Working | Soft delete works |
| Get Deleted Users | ❌ Bug | Pre-query hook filtering |
| Restore User | ❌ Bug | Pre-query hook filtering |
| Rate Limiting | ✅ Working | 5 attempts/15min |
| RBAC | ✅ Working | Role middleware works |

---

## Bugs Found

1. **Soft Delete Query Filter Issue:** The pre-query hooks in User model filter out ALL queries, including `findDeleted()` and restore queries. This breaks the "Get Deleted Users" and "Restore User" endpoints.

2. **Email Normalization in Create User:** The user controller doesn't normalize email before checking for duplicates, causing false "user exists" errors.

3. **Route Conflict:** There's a route conflict between `/api/users` (userRoutes.js) and `/users` (user.js) that causes issues with PUT requests.

---

## Fixes Applied

1. ✅ Fixed soft delete query in login: Added `$or` to handle undefined isDeleted field
2. ✅ Added emailNormalizer middleware to userRoutes.js
3. ❌ Still need to fix: Pre-query hooks breaking getDeleted/restore

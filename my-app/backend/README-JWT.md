# JWT Authentication System for HRMS

This document provides a complete guide to the JWT authentication system implemented in the HRMS backend.

## 🚀 Features

- **Secure JWT Authentication** with access and refresh tokens
- **Role-based Authorization** (Employee, HR, Admin)
- **Password Hashing** using bcryptjs
- **Rate Limiting** for authentication endpoints
- **Token Refresh** mechanism
- **Profile Management** (view, update, change password)
- **Comprehensive Error Handling** with specific error codes
- **Development Mode** for easier testing

## 📁 File Structure

```
backend/
├── config/
│   └── auth.js              # JWT configuration and utilities
├── middleware/
│   └── auth.js              # Authentication middleware
├── routes/
│   └── auth.js              # Authentication routes
├── models/
│   └── index.js             # Database models
├── server.js                # Main server file
├── test-auth.js             # Authentication test script
└── README-JWT.md            # This file
```

## 🛠️ Setup Instructions

### 1. Install Dependencies

The required dependencies are already installed in your `package.json`:

```json
{
  "bcryptjs": "^3.0.2",
  "jsonwebtoken": "^9.0.2",
  "express-rate-limit": "^8.1.0"
}
```

### 2. Environment Variables

Create a `.env` file in the backend directory:

```env
# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Database
MONGO_URI=mongodb://127.0.0.1:27017/hrms

# Server
PORT=5000
NODE_ENV=development

# Security
BCRYPT_ROUNDS=12
```

**⚠️ Important:** Change the `JWT_SECRET` to a strong, random string in production!

### 3. Start the Server

```bash
cd my-app/backend
npm start
# or
node server.js
```

## 🔐 Authentication Endpoints

### POST `/api/auth/register`
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "Employee"  // Optional: "Employee", "HR", or "Admin"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "Employee",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token",
    "tokenType": "Bearer",
    "expiresIn": "7d"
  }
}
```

### POST `/api/auth/login`
Login with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "Employee",
      "lastLogin": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token",
    "tokenType": "Bearer",
    "expiresIn": "7d"
  }
}
```

### POST `/api/auth/refresh`
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "jwt_refresh_token"
}
```

### GET `/api/auth/me`
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <access_token>
```

### PUT `/api/auth/profile`
Update user profile (requires authentication).

**Request Body:**
```json
{
  "name": "Updated Name",
  "email": "newemail@example.com"
}
```

### POST `/api/auth/change-password`
Change user password (requires authentication).

**Request Body:**
```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

### POST `/api/auth/verify`
Verify JWT token validity.

**Headers:**
```
Authorization: Bearer <access_token>
```

### POST `/api/auth/logout`
Logout user (client-side token removal).

## 🛡️ Protected Routes

All HRMS routes are protected and require authentication:

- `GET /api/employees` - List employees
- `POST /api/employees` - Create employee
- `GET /api/candidates` - List candidates
- `POST /api/candidates` - Create candidate
- And all other CRUD operations...

**Headers for Protected Routes:**
```
Authorization: Bearer <access_token>
```

## 👥 Role-Based Authorization

### Employee Role
- Can read their own data
- Limited access to other resources

### HR Role
- Can read/write most resources
- Cannot delete critical data

### Admin Role
- Full access to all resources
- Can perform all operations

## 🧪 Testing the Authentication System

### 1. Run the Test Script

```bash
# Install axios if not already installed
npm install axios

# Run the test script
node test-auth.js
```

### 2. Manual Testing with curl

```bash
# Register a new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "Employee"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Access protected route (replace TOKEN with actual token)
curl -X GET http://localhost:5000/api/employees \
  -H "Authorization: Bearer TOKEN"
```

### 3. Testing with Postman

1. Import the following collection or create requests manually
2. Set up environment variables for `base_url` and `token`
3. Use the token from login response in Authorization header

## 🔧 Frontend Integration

### 1. Store Tokens

```javascript
// After successful login
const { accessToken, refreshToken } = response.data.data;

// Store in localStorage or secure storage
localStorage.setItem('accessToken', accessToken);
localStorage.setItem('refreshToken', refreshToken);
```

### 2. Add Authorization Header

```javascript
// For all API requests
const token = localStorage.getItem('accessToken');

fetch('/api/employees', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

### 3. Handle Token Refresh

```javascript
async function refreshToken() {
  const refreshToken = localStorage.getItem('refreshToken');
  
  try {
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });
    
    const data = await response.json();
    
    if (data.success) {
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      return data.data.accessToken;
    }
  } catch (error) {
    // Redirect to login
    window.location.href = '/login';
  }
}
```

### 4. Axios Interceptor Example

```javascript
import axios from 'axios';

// Request interceptor to add token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const newToken = await refreshToken();
      if (newToken) {
        // Retry the original request
        error.config.headers.Authorization = `Bearer ${newToken}`;
        return axios.request(error.config);
      }
    }
    return Promise.reject(error);
  }
);
```

## 🚨 Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "code": "ERROR_CODE"
}
```

### Common Error Codes

- `NO_TOKEN` - No authorization token provided
- `INVALID_TOKEN` - Token is malformed or invalid
- `TOKEN_EXPIRED` - Token has expired
- `INVALID_CREDENTIALS` - Wrong email/password
- `USER_EXISTS` - User already registered
- `INSUFFICIENT_PERMISSIONS` - User lacks required role
- `RATE_LIMIT_EXCEEDED` - Too many requests

## 🔒 Security Features

1. **Password Hashing**: Uses bcryptjs with configurable rounds
2. **JWT Security**: Tokens include issuer and audience claims
3. **Rate Limiting**: Prevents brute force attacks
4. **Input Validation**: All inputs are validated and sanitized
5. **Error Codes**: Specific error codes for better debugging
6. **Token Expiration**: Configurable token lifetimes

## 🛠️ Development vs Production

### Development Mode
- Authentication is bypassed for easier testing
- Default admin user is automatically assigned
- More verbose error messages

### Production Mode
- Strict authentication required
- Enhanced security measures
- Minimal error information exposure

## 📝 API Response Format

All API responses follow this format:

```json
{
  "success": true|false,
  "message": "Human readable message",
  "data": {}, // Response data (if any)
  "code": "ERROR_CODE" // Error code (if error)
}
```

## 🚀 Getting Started

1. **Start MongoDB**: Make sure MongoDB is running
2. **Set Environment Variables**: Create `.env` file with your configuration
3. **Start Server**: Run `node server.js`
4. **Test Authentication**: Run `node test-auth.js`
5. **Integrate Frontend**: Use the provided examples to integrate with your frontend

## 📞 Support

If you encounter any issues:

1. Check the server logs for detailed error messages
2. Verify your environment variables are set correctly
3. Ensure MongoDB is running and accessible
4. Test with the provided test script
5. Check the error codes in the API responses

---

**Happy Coding! 🎉**


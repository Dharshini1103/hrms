/**
 * JWT Authentication Test Script
 * 
 * This script demonstrates how to use the JWT authentication system.
 * Run this with: node test-auth.js
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// Test configuration
const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'password123',
  role: 'Employee'
};

const adminUser = {
  name: 'Admin User',
  email: 'admin@example.com',
  password: 'admin123',
  role: 'Admin'
};

let authToken = '';
let refreshToken = '';

/**
 * Test user registration
 */
async function testRegistration() {
  console.log('\n🔐 Testing User Registration...');
  
  try {
    const response = await axios.post(`${BASE_URL}/auth/register`, testUser);
    console.log('✅ Registration successful:', response.data);
    
    if (response.data.data) {
      authToken = response.data.data.accessToken;
      refreshToken = response.data.data.refreshToken;
    }
  } catch (error) {
    if (error.response?.status === 409) {
      console.log('ℹ️  User already exists, proceeding to login...');
    } else {
      console.error('❌ Registration failed:', error.response?.data || error.message);
    }
  }
}

/**
 * Test user login
 */
async function testLogin() {
  console.log('\n🔑 Testing User Login...');
  
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    
    console.log('✅ Login successful:', response.data);
    
    if (response.data.data) {
      authToken = response.data.data.accessToken;
      refreshToken = response.data.data.refreshToken;
    }
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data || error.message);
  }
}

/**
 * Test token verification
 */
async function testTokenVerification() {
  console.log('\n🔍 Testing Token Verification...');
  
  if (!authToken) {
    console.log('❌ No auth token available');
    return;
  }
  
  try {
    const response = await axios.post(`${BASE_URL}/auth/verify`, {}, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log('✅ Token verification successful:', response.data);
  } catch (error) {
    console.error('❌ Token verification failed:', error.response?.data || error.message);
  }
}

/**
 * Test getting user profile
 */
async function testGetProfile() {
  console.log('\n👤 Testing Get Profile...');
  
  if (!authToken) {
    console.log('❌ No auth token available');
    return;
  }
  
  try {
    const response = await axios.get(`${BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log('✅ Get profile successful:', response.data);
  } catch (error) {
    console.error('❌ Get profile failed:', error.response?.data || error.message);
  }
}

/**
 * Test accessing protected route
 */
async function testProtectedRoute() {
  console.log('\n🛡️  Testing Protected Route Access...');
  
  if (!authToken) {
    console.log('❌ No auth token available');
    return;
  }
  
  try {
    const response = await axios.get(`${BASE_URL}/employees`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log('✅ Protected route access successful:', response.data);
  } catch (error) {
    console.error('❌ Protected route access failed:', error.response?.data || error.message);
  }
}

/**
 * Test token refresh
 */
async function testTokenRefresh() {
  console.log('\n🔄 Testing Token Refresh...');
  
  if (!refreshToken) {
    console.log('❌ No refresh token available');
    return;
  }
  
  try {
    const response = await axios.post(`${BASE_URL}/auth/refresh`, {
      refreshToken: refreshToken
    });
    
    console.log('✅ Token refresh successful:', response.data);
    
    if (response.data.data) {
      authToken = response.data.data.accessToken;
      refreshToken = response.data.data.refreshToken;
    }
  } catch (error) {
    console.error('❌ Token refresh failed:', error.response?.data || error.message);
  }
}

/**
 * Test unauthorized access
 */
async function testUnauthorizedAccess() {
  console.log('\n🚫 Testing Unauthorized Access...');
  
  try {
    const response = await axios.get(`${BASE_URL}/employees`);
    console.log('❌ Unauthorized access should have failed:', response.data);
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ Unauthorized access properly blocked:', error.response.data);
    } else {
      console.error('❌ Unexpected error:', error.response?.data || error.message);
    }
  }
}

/**
 * Test invalid token
 */
async function testInvalidToken() {
  console.log('\n❌ Testing Invalid Token...');
  
  try {
    const response = await axios.get(`${BASE_URL}/employees`, {
      headers: {
        'Authorization': 'Bearer invalid_token_here'
      }
    });
    console.log('❌ Invalid token should have failed:', response.data);
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ Invalid token properly rejected:', error.response.data);
    } else {
      console.error('❌ Unexpected error:', error.response?.data || error.message);
    }
  }
}

/**
 * Test role-based authorization
 */
async function testRoleAuthorization() {
  console.log('\n👥 Testing Role-based Authorization...');
  
  // First, create an admin user
  try {
    await axios.post(`${BASE_URL}/auth/register`, adminUser);
    console.log('✅ Admin user created');
  } catch (error) {
    if (error.response?.status === 409) {
      console.log('ℹ️  Admin user already exists');
    } else {
      console.error('❌ Admin user creation failed:', error.response?.data || error.message);
      return;
    }
  }
  
  // Login as admin
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: adminUser.email,
      password: adminUser.password
    });
    
    const adminToken = response.data.data.accessToken;
    
    // Try to access HR/Admin only route
    const protectedResponse = await axios.get(`${BASE_URL}/employees`, {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    
    console.log('✅ Admin role authorization successful:', protectedResponse.data);
  } catch (error) {
    console.error('❌ Admin role authorization failed:', error.response?.data || error.message);
  }
}

/**
 * Test profile update
 */
async function testProfileUpdate() {
  console.log('\n✏️  Testing Profile Update...');
  
  if (!authToken) {
    console.log('❌ No auth token available');
    return;
  }
  
  try {
    const response = await axios.put(`${BASE_URL}/auth/profile`, {
      name: 'Updated Test User'
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log('✅ Profile update successful:', response.data);
  } catch (error) {
    console.error('❌ Profile update failed:', error.response?.data || error.message);
  }
}

/**
 * Test password change
 */
async function testPasswordChange() {
  console.log('\n🔒 Testing Password Change...');
  
  if (!authToken) {
    console.log('❌ No auth token available');
    return;
  }
  
  try {
    const response = await axios.post(`${BASE_URL}/auth/change-password`, {
      currentPassword: testUser.password,
      newPassword: 'newpassword123'
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log('✅ Password change successful:', response.data);
    
    // Update the test user password for future tests
    testUser.password = 'newpassword123';
  } catch (error) {
    console.error('❌ Password change failed:', error.response?.data || error.message);
  }
}

/**
 * Test logout
 */
async function testLogout() {
  console.log('\n👋 Testing Logout...');
  
  if (!authToken) {
    console.log('❌ No auth token available');
    return;
  }
  
  try {
    const response = await axios.post(`${BASE_URL}/auth/logout`, {}, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log('✅ Logout successful:', response.data);
  } catch (error) {
    console.error('❌ Logout failed:', error.response?.data || error.message);
  }
}

/**
 * Main test runner
 */
async function runTests() {
  console.log('🚀 Starting JWT Authentication Tests...\n');
  
  try {
    await testRegistration();
    await testLogin();
    await testTokenVerification();
    await testGetProfile();
    await testProtectedRoute();
    await testTokenRefresh();
    await testUnauthorizedAccess();
    await testInvalidToken();
    await testRoleAuthorization();
    await testProfileUpdate();
    await testPasswordChange();
    await testLogout();
    
    console.log('\n🎉 All tests completed!');
  } catch (error) {
    console.error('\n💥 Test suite failed:', error.message);
  }
}

// Check if axios is available
try {
  require.resolve('axios');
  runTests();
} catch (error) {
  console.log('❌ axios is not installed. Please install it first:');
  console.log('npm install axios');
  console.log('\nThen run this test script again.');
}


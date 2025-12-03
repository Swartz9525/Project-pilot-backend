// Quick test script to verify JWT token
const jwt = require('jsonwebtoken');

// Get the secret from .env
require('dotenv').config();

const SECRET = process.env.JWT_SECRET || 'projectpilotsecret';

console.log('=== JWT Token Test ===');
console.log('Secret being used:', SECRET);
console.log('');

// Test 1: Generate a token
const testPayload = { id: '12345', email: 'test@example.com' };
const testToken = jwt.sign(testPayload, SECRET, { expiresIn: '7d' });

console.log('✅ Generated test token:', testToken.substring(0, 50) + '...');
console.log('');

// Test 2: Verify the token
try {
    const decoded = jwt.verify(testToken, SECRET);
    console.log('✅ Token verified successfully!');
    console.log('Decoded payload:', decoded);
} catch (err) {
    console.log('❌ Token verification failed:', err.message);
}

console.log('');
console.log('=== Instructions ===');
console.log('If you see "Token verified successfully", the JWT setup is working.');
console.log('The issue is likely an old token in localStorage.');
console.log('');
console.log('To fix:');
console.log('1. Open browser DevTools (F12)');
console.log('2. Go to Application → Local Storage');
console.log('3. Delete "token" and "user" items');
console.log('4. Log in again');

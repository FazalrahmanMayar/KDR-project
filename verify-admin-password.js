/**
 * Verify Admin Password Script
 * 
 * This script checks if the admin user's password is properly hashed.
 * 
 * Usage: node verify-admin-password.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const verifyAdminPassword = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');

    const email = 'admin@example.com';

    // Find user directly from MongoDB
    const db = mongoose.connection.db;
    const user = await db.collection('users').findOne({ email: email.toLowerCase() });

    if (!user) {
      console.log(`❌ No user found with email: ${email}`);
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log('=== Admin User Password Status ===\n');
    console.log(`Email: ${user.email}`);
    console.log(`Username: ${user.username}`);
    console.log(`Role: ${user.role}`);
    console.log(`isActive: ${user.isActive}`);
    console.log(`isDeleted: ${user.isDeleted}`);
    console.log(`\nPassword stored in DB:`);
    console.log(`  ${user.password.substring(0, 20)}...`);
    console.log(`\nPassword Analysis:`);
    
    if (!user.password) {
      console.log(`❌ Password field is missing or null`);
    } else if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$') || user.password.startsWith('$2y$')) {
      console.log(`✅ Password is properly hashed (bcrypt)`);
      console.log(`   Hash algorithm: ${user.password.substring(0, 4)}`);
    } else if (user.password === 'admin123' || user.password === 'admin') {
      console.log(`❌ CRITICAL: Password is stored as PLAIN TEXT!`);
      console.log(`   This is a security vulnerability!`);
    } else {
      console.log(`❓ Password format unknown - may not be properly hashed`);
    }

    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

verifyAdminPassword();

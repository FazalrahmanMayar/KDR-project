/**
 * Debug Login Script
 * 
 * This script simulates the login process to debug the issue.
 * 
 * Usage: node debug-login.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const debugLogin = async () => {
  try {
    console.log('=== Debug Login Process ===\n');
    
    console.log('Step 1: Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Step 2: Simulate email normalization (what the middleware does)
    const inputEmail = 'admin@example.com';
    const inputPassword = 'admin123';
    const normalizedEmail = inputEmail.toLowerCase().trim();
    
    console.log('Step 2: Email normalization');
    console.log(`  Input email: ${inputEmail}`);
    console.log(`  Normalized email: ${normalizedEmail}\n`);

    // Step 3: Find user with the normalized email (bypassing Mongoose for direct comparison)
    const db = mongoose.connection.db;
    const user = await db.collection('users').findOne({ email: normalizedEmail });
    
    console.log('Step 3: Find user by email');
    console.log(`  Query: { email: "${normalizedEmail}" }`);
    
    if (!user) {
      console.log('  ❌ User not found!\n');
      await mongoose.disconnect();
      process.exit(1);
    }
    
    console.log(`  ✅ User found: ${user.email}`);
    console.log(`  Username: ${user.username}`);
    console.log(`  Role: ${user.role}`);
    console.log(`  isActive: ${user.isActive}`);
    console.log(`  isDeleted: ${user.isDeleted}\n`);

    // Step 4: Check password
    console.log('Step 4: Password comparison');
    console.log(`  Input password: ${inputPassword}`);
    console.log(`  Stored hash: ${user.password.substring(0, 20)}...\n`);
    
    const isMatch = await bcrypt.compare(inputPassword, user.password);
    console.log(`  bcrypt.compare result: ${isMatch ? '✅ MATCH' : '❌ NO MATCH'}\n`);

    // Step 5: Simulate what the login route does with Mongoose
    console.log('Step 5: Simulating Mongoose query with soft delete filter');
    const User = require('./src/models/User');
    const mongooseUser = await User.findOne({ email: normalizedEmail }).select('+password');
    
    if (!mongooseUser) {
      console.log('  ❌ User not found by Mongoose query!');
      console.log('  This means the soft delete filter is excluding the user.\n');
    } else {
      console.log(`  ✅ Mongoose user found: ${mongooseUser.email}`);
      console.log(`  Password field exists: ${!!mongooseUser.password}`);
      
      const mongooseMatch = await bcrypt.compare(inputPassword, mongooseUser.password);
      console.log(`  bcrypt.compare result: ${mongooseMatch ? '✅ MATCH' : '❌ NO MATCH'}\n`);
    }

    await mongoose.disconnect();
    console.log('=== Debug Complete ===');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

debugLogin();

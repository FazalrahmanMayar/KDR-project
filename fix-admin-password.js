/**
 * Fix Admin Password Script
 * 
 * This script hashes the password for an existing user in MongoDB.
 * Use this if the admin user's password is stored as plain text.
 * 
 * Usage: node fix-admin-password.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const fixAdminPassword = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const email = 'admin@example.com';
    const newPassword = 'admin123'; // The plain text password you want to set

    // Hash the password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    console.log('Password hashed successfully');

    // Update the user in MongoDB directly (bypassing Mongoose schema to ensure update happens)
    const db = mongoose.connection.db;
    const result = await db.collection('users').updateOne(
      { email: email.toLowerCase() },
      { $set: { password: hashedPassword } }
    );

    if (result.modifiedCount > 0) {
      console.log(`✅ Success! Password updated for ${email}`);
      
      // Verify the update
      const user = await db.collection('users').findOne({ email: email.toLowerCase() });
      console.log(`\nVerification:`);
      console.log(`- Email: ${user.email}`);
      console.log(`- Password starts with: ${user.password.substring(0, 10)}...`);
      console.log(`- Password is hashed: ${user.password.startsWith('$2') ? 'YES ✅' : 'NO ❌'}`);
    } else {
      console.log(`❌ No user found with email: ${email}`);
    }

    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

fixAdminPassword();

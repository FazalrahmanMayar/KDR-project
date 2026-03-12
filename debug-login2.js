const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const debugLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const db = mongoose.connection.db;
    
    const email = 'admin@example.com';
    const password = 'admin123';
    
    // Try the exact query from login
    console.log('Query 1: Simple findOne');
    let user = await db.collection('users').findOne({ email });
    console.log('  Result:', user ? `Found: ${user.email}` : 'Not found');
    
    console.log('\nQuery 2: With isDeleted: false');
    user = await db.collection('users').findOne({ email, isDeleted: false });
    console.log('  Result:', user ? `Found: ${user.email}` : 'Not found');
    
    console.log('\nQuery 3: With $or (isDeleted: false OR isDeleted not exists)');
    user = await db.collection('users').findOne({ 
      email, 
      $or: [{ isDeleted: false }, { isDeleted: { $exists: false } }] 
    });
    console.log('  Result:', user ? `Found: ${user.email}, password: ${user.password.substring(0, 15)}...` : 'Not found');
    
    if (user) {
      console.log('\nTesting bcrypt.compare:');
      const isMatch = await bcrypt.compare(password, user.password);
      console.log('  Result:', isMatch ? 'MATCH ✅' : 'NO MATCH ❌');
    }
    
    // Now try with Mongoose
    console.log('\n--- Mongoose Query ---');
    const User = require('./src/models/User');
    const mongooseUser = await User.findOne({ email });
    console.log('Mongoose result:', mongooseUser ? `Found: ${mongooseUser.email}` : 'Not found');
    
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
};

debugLogin();

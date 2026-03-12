const mongoose = require('mongoose');
require('dotenv').config();

const listAllUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const db = mongoose.connection.db;
    const users = await db.collection('users').find({}).toArray();
    console.log('Total users (including deleted):', users.length);
    users.forEach(u => {
      console.log(`- ${u.email} (${u.username}) - role: ${u.role}, isDeleted: ${u.isDeleted}`);
    });
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
};

listAllUsers();

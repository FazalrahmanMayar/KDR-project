require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const User = require('./models/User');

const app = express();

// ============================================
// EXPRESS INITIALIZATION
// ============================================
const PORT = process.env.PORT || 5000;

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors());                        // Enable CORS
app.use(express.json());                // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// ============================================
// ROOT ROUTE ("/")
// ============================================

// @route   GET /
// @desc    Welcome message - API Home
// @access  Public
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to RBAC API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      users: '/api/users'
    },
    timestamp: new Date().toISOString()
  });
});

// @route   GET /health
// @desc    Health check endpoint
// @access  Public
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ============================================
// API ROUTES WITH PREFIX
// ============================================

// Auth routes - /api/auth
app.use('/api/auth', require('./routes/auth'));

// Also mount at /auth for alternative access
app.use('/auth', require('./routes/auth'));

// User routes - /api/users
app.use('/api/users', require('./routes/userRoutes'));

// Legacy routes (kept for backward compatibility)
app.use('/users', require('./routes/user'));

// ============================================
// 404 HANDLER (Undefined Routes)
// ============================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { error: err.message })
  });
});

// ============================================
// DATABASE & SERVER STARTUP
// ============================================

// Connect to MongoDB
connectDB();

// Seed initial admin user
const seedAdminUser = async () => {
  try {
    // Check if User model has ROLES (for backward compatibility)
    if (User.ROLES) {
      const adminExists = await User.findOne({ role: User.ROLES.ADMIN });
      
      if (!adminExists) {
        await User.create({
          username: 'admin',
          name: 'Admin User',
          email: 'admin@example.com',
          password: 'admin123',
          role: User.ROLES.ADMIN,
          isActive: true
        });
        console.log('✅ Admin user created: admin@example.com / admin123');
      }
    }
  } catch (error) {
    console.error('❌ Error seeding admin user:', error.message);
  }
};

// Start server
app.listen(PORT, async () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
  
  // Seed admin user
  await seedAdminUser();
  
  console.log('\n✅ RBAC Backend is ready!\n');
});

module.exports = app;

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Model for MongoDB
 * Schema includes: name, email, password, role, createdAt
 */
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [30, 'Username cannot exceed 30 characters']
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password by default
  },
  role: {
    type: String,
    enum: ['admin', 'manager', 'user', 'guest'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Soft delete fields
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Soft delete - exclude deleted users from all queries
// Use query hint to bypass this filter for special queries
let softDeleteFilterApplied = false;

userSchema.pre('find', function() {
  // Skip filter if query has _byPassSoftDelete flag
  if (this._byPassSoftDelete) return;
  softDeleteFilterApplied = true;
  this.where({ $or: [{ isDeleted: false }, { isDeleted: { $exists: false } }] });
});

userSchema.pre('findOne', function() {
  if (this._byPassSoftDelete) return;
  softDeleteFilterApplied = true;
  this.where({ $or: [{ isDeleted: false }, { isDeleted: { $exists: false } }] });
});

userSchema.pre('countDocuments', function() {
  if (this._byPassSoftDelete) return;
  softDeleteFilterApplied = true;
  this.where({ $or: [{ isDeleted: false }, { isDeleted: { $exists: false } }] });
});

// Hash password before saving (only if modified)
userSchema.pre('save', async function(next) {
  // Only hash if password is modified and not already hashed
  if (!this.isModified('password') || this.password.startsWith('$2')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Get permissions based on role
userSchema.methods.getPermissions = function() {
  const rolePermissions = {
    admin: ['read:users', 'write:users', 'delete:users', 'read:roles', 'write:roles', 'read:resources', 'write:resources', 'delete:resources'],
    manager: ['read:users', 'write:users', 'read:resources', 'write:resources'],
    user: ['read:users', 'write:users', 'read:resources', 'write:resources'],
    guest: ['read:resources']
  };
  return rolePermissions[this.role] || [];
};

// Soft delete instance method
userSchema.methods.softDelete = async function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  await this.save();
};

// Restore soft deleted user
userSchema.methods.restore = async function() {
  this.isDeleted = false;
  this.deletedAt = null;
  await this.save();
};

// Static method to find deleted users (for admin) - bypasses soft delete filter
userSchema.statics.findDeleted = function(query = {}) {
  const q = this.find({ ...query, isDeleted: true });
  q._byPassSoftDelete = true;
  return q;
};

const User = mongoose.model('User', userSchema);

// Role constants
User.ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user',
  GUEST: 'guest'
};

module.exports = User;

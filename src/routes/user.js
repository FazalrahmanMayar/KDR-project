const express = require('express');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/authMiddleware');
const { checkRole, checkPermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// @route   GET /users
// @desc    Get all users (admin only)
// @access  Private/Admin
router.get('/', checkRole(User.ROLES.ADMIN), async (req, res) => {
  try {
    const users = await User.find().select('-password');

    res.json({
      success: true,
      data: {
        users,
        count: users.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /users/:id
// @desc    Get user by ID
// @access  Private (Admin, Manager, or own user)
router.get('/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    const currentUser = req.user;

    // Check if user is admin, manager, or accessing their own profile
    if (
      currentUser.role !== User.ROLES.ADMIN &&
      currentUser.role !== User.ROLES.MANAGER &&
      currentUser._id.toString() !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this user'
      });
    }

    const user = await User.findById(userId).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /users/:id
// @desc    Update user
// @access  Private (Admin or own user)
router.put('/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    const currentUser = req.user;
    const { username, email, role, isActive } = req.body;

    // Check if user is admin or accessing their own profile
    if (
      currentUser.role !== User.ROLES.ADMIN &&
      currentUser._id.toString() !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this user'
      });
    }

    // Non-admin cannot change role or isActive
    if (currentUser.role !== User.ROLES.ADMIN) {
      delete req.body.role;
      delete req.body.isActive;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   DELETE /users/:id
// @desc    Delete user (admin only)
// @access  Private/Admin
router.delete('/:id', checkRole(User.ROLES.ADMIN), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;

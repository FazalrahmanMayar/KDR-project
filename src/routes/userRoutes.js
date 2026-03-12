const express = require('express');
const router = express.Router();
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  restoreUser,
  getDeletedUsers
} = require('../controllers/userController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/permissionMiddleware');
const emailNormalizer = require('../middleware/emailNormalizer');

/**
 * User Routes
 * Base path: /api/users
 */

// Apply email normalization to user routes
router.use(emailNormalizer);

// Apply auth middleware to all routes
router.use(authMiddleware);

// @route   GET /api/users/deleted
// @desc    Get all deleted users
// @access  Private/Admin
router.get('/deleted', checkRole('admin'), getDeletedUsers);

// @route   POST /api/users
// @desc    Create a new user
// @access  Private/Admin
router.post('/', checkRole('admin', 'manager'), createUser);

// @route   GET /api/users
// @desc    Get all users
// @access  Private/Admin
router.get('/', checkRole('admin'), getAllUsers);

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', getUserById);

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Private
router.put('/:id', updateUser);

// @route   DELETE /api/users/:id
// @desc    Delete user (soft delete)
// @access  Private/Admin
router.delete('/:id', checkRole('admin'), deleteUser);

// @route   POST /api/users/:id/restore
// @desc    Restore deleted user
// @access  Private/Admin
router.post('/:id/restore', checkRole('admin'), restoreUser);

module.exports = router;

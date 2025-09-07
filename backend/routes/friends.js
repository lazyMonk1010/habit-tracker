const express = require('express');
const { query, param } = require('express-validator');
const { 
  searchUsers, 
  followUser, 
  unfollowUser, 
  getFollowing, 
  getFollowers, 
  getFriendsActivity, 
  getUserProfile 
} = require('../controllers/friendController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation rules
const searchValidation = [
  query('query')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Search query must be between 2 and 50 characters'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

const userIdValidation = [
  param('userId')
    .isMongoId()
    .withMessage('Valid user ID is required')
];

const usernameValidation = [
  param('username')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Valid username is required')
];

// All routes require authentication
router.use(auth);

// Routes
router.get('/search', searchValidation, searchUsers);
router.post('/follow/:userId', userIdValidation, followUser);
router.delete('/unfollow/:userId', userIdValidation, unfollowUser);
router.get('/following', paginationValidation, getFollowing);
router.get('/followers', paginationValidation, getFollowers);
router.get('/activity', paginationValidation, getFriendsActivity);
router.get('/profile/:username', usernameValidation, getUserProfile);

module.exports = router;

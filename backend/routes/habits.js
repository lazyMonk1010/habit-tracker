const express = require('express');
const { body } = require('express-validator');
const { 
  createHabit, 
  getUserHabits, 
  getHabit, 
  updateHabit, 
  deleteHabit, 
  getHabitStats 
} = require('../controllers/habitController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation rules
const habitValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title is required and must be less than 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('category')
    .optional()
    .isIn(['health', 'fitness', 'learning', 'productivity', 'mindfulness', 'social', 'other'])
    .withMessage('Invalid category'),
  body('frequency')
    .optional()
    .isIn(['daily', 'weekly'])
    .withMessage('Frequency must be either daily or weekly'),
  body('targetDays')
    .optional()
    .isArray()
    .withMessage('Target days must be an array'),
  body('color')
    .optional()
    .matches(/^#[0-9A-F]{6}$/i)
    .withMessage('Color must be a valid hex color'),
  body('icon')
    .optional()
    .trim()
    .isLength({ max: 10 })
    .withMessage('Icon must be less than 10 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean value')
];

// All routes require authentication
router.use(auth);

// Routes
router.post('/', habitValidation, createHabit);
router.get('/', getUserHabits);
router.get('/:id', getHabit);
router.put('/:id', habitValidation, updateHabit);
router.delete('/:id', deleteHabit);
router.get('/:id/stats', getHabitStats);

module.exports = router;

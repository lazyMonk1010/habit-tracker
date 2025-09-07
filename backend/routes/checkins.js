const express = require('express');
const { body, query } = require('express-validator');
const { 
  createOrUpdateCheckin, 
  getCheckins, 
  getCheckinsByDate, 
  deleteCheckin 
} = require('../controllers/checkinController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation rules
const checkinValidation = [
  body('habitId')
    .isMongoId()
    .withMessage('Valid habit ID is required'),
  body('date')
    .isISO8601()
    .withMessage('Valid date is required'),
  body('completed')
    .isBoolean()
    .withMessage('Completed must be a boolean value'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must be less than 500 characters'),
  body('mood')
    .optional()
    .isIn(['😢', '😐', '😊', '🤩'])
    .withMessage('Invalid mood selection')
];

const getCheckinsValidation = [
  query('habitId')
    .optional()
    .isMongoId()
    .withMessage('Valid habit ID is required'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Valid start date is required'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Valid end date is required')
];

// All routes require authentication
router.use(auth);

// Routes
router.post('/', checkinValidation, createOrUpdateCheckin);
router.get('/', getCheckinsValidation, getCheckins);
router.get('/date/:date', getCheckinsByDate);
router.delete('/:id', deleteCheckin);

module.exports = router;

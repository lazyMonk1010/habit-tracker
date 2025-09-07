const mongoose = require('mongoose');

const checkinSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  habit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Habit',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500,
    default: ''
  },
  mood: {
    type: String,
    enum: ['😢', '😐', '😊', '🤩'],
    default: '😊'
  }
}, {
  timestamps: true
});

// Compound index to ensure one checkin per habit per day
checkinSchema.index({ user: 1, habit: 1, date: 1 }, { unique: true });

// Index for efficient queries
checkinSchema.index({ user: 1, date: -1 });
checkinSchema.index({ habit: 1, date: -1 });

module.exports = mongoose.model('Checkin', checkinSchema);

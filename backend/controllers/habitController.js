const { validationResult } = require('express-validator');
const Habit = require('../models/Habit');
const Checkin = require('../models/Checkin');

// Create a new habit
const createHabit = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const habitData = {
      ...req.body,
      user: req.user._id
    };

    const habit = new Habit(habitData);
    await habit.save();

    res.status(201).json({
      message: 'Habit created successfully',
      habit
    });
  } catch (error) {
    console.error('Create habit error:', error);
    res.status(500).json({ message: 'Server error during habit creation' });
  }
};

// Get all habits for a user
const getUserHabits = async (req, res) => {
  try {
    const { isActive } = req.query;
    const filter = { user: req.user._id };
    
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    const habits = await Habit.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'username firstName lastName');

    res.json({ habits });
  } catch (error) {
    console.error('Get user habits error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get a specific habit
const getHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('user', 'username firstName lastName');

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    res.json({ habit });
  } catch (error) {
    console.error('Get habit error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a habit
const updateHabit = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    res.json({
      message: 'Habit updated successfully',
      habit
    });
  } catch (error) {
    console.error('Update habit error:', error);
    res.status(500).json({ message: 'Server error during habit update' });
  }
};

// Delete a habit
const deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Also delete all checkins for this habit
    await Checkin.deleteMany({ habit: req.params.id });

    res.json({ message: 'Habit deleted successfully' });
  } catch (error) {
    console.error('Delete habit error:', error);
    res.status(500).json({ message: 'Server error during habit deletion' });
  }
};

// Get habit statistics
const getHabitStats = async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Get checkins for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const checkins = await Checkin.find({
      habit: req.params.id,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: -1 });

    const totalDays = 30;
    const completedDays = checkins.filter(c => c.completed).length;
    const completionRate = totalDays > 0 ? (completedDays / totalDays) * 100 : 0;

    res.json({
      habit: {
        _id: habit._id,
        title: habit.title,
        currentStreak: habit.currentStreak,
        longestStreak: habit.longestStreak,
        totalCompletions: habit.totalCompletions
      },
      stats: {
        completionRate: Math.round(completionRate * 100) / 100,
        completedDays,
        totalDays,
        recentCheckins: checkins.slice(0, 7) // Last 7 days
      }
    });
  } catch (error) {
    console.error('Get habit stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createHabit,
  getUserHabits,
  getHabit,
  updateHabit,
  deleteHabit,
  getHabitStats
};

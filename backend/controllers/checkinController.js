const { validationResult } = require('express-validator');
const Checkin = require('../models/Checkin');
const Habit = require('../models/Habit');

// Create or update a checkin
const createOrUpdateCheckin = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { habitId, date, completed, notes, mood } = req.body;

    // Verify habit belongs to user
    const habit = await Habit.findOne({
      _id: habitId,
      user: req.user._id
    });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Parse date
    const checkinDate = new Date(date);
    checkinDate.setHours(0, 0, 0, 0);

    // Find existing checkin or create new one
    let checkin = await Checkin.findOne({
      user: req.user._id,
      habit: habitId,
      date: checkinDate
    });

    if (checkin) {
      // Update existing checkin
      checkin.completed = completed;
      checkin.notes = notes || '';
      checkin.mood = mood || '😊';
      await checkin.save();
    } else {
      // Create new checkin
      checkin = new Checkin({
        user: req.user._id,
        habit: habitId,
        date: checkinDate,
        completed,
        notes: notes || '',
        mood: mood || '😊'
      });
      await checkin.save();
    }

    // Update habit streaks and completion count
    await updateHabitStats(habitId, req.user._id);

    res.json({
      message: 'Checkin saved successfully',
      checkin
    });
  } catch (error) {
    console.error('Create/update checkin error:', error);
    res.status(500).json({ message: 'Server error during checkin save' });
  }
};

// Get checkins for a specific date range
const getCheckins = async (req, res) => {
  try {
    const { habitId, startDate, endDate } = req.query;
    const filter = { user: req.user._id };

    if (habitId) {
      // Verify habit belongs to user
      const habit = await Habit.findOne({
        _id: habitId,
        user: req.user._id
      });

      if (!habit) {
        return res.status(404).json({ message: 'Habit not found' });
      }
      filter.habit = habitId;
    }

    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const checkins = await Checkin.find(filter)
      .populate('habit', 'title color icon')
      .sort({ date: -1 });

    res.json({ checkins });
  } catch (error) {
    console.error('Get checkins error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get checkins for a specific date
const getCheckinsByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const checkinDate = new Date(date);
    checkinDate.setHours(0, 0, 0, 0);

    const checkins = await Checkin.find({
      user: req.user._id,
      date: checkinDate
    }).populate('habit', 'title color icon category');

    res.json({ checkins });
  } catch (error) {
    console.error('Get checkins by date error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a checkin
const deleteCheckin = async (req, res) => {
  try {
    const checkin = await Checkin.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!checkin) {
      return res.status(404).json({ message: 'Checkin not found' });
    }

    // Update habit stats after deletion
    await updateHabitStats(checkin.habit, req.user._id);

    res.json({ message: 'Checkin deleted successfully' });
  } catch (error) {
    console.error('Delete checkin error:', error);
    res.status(500).json({ message: 'Server error during checkin deletion' });
  }
};

// Helper function to update habit statistics
const updateHabitStats = async (habitId, userId) => {
  try {
    const habit = await Habit.findOne({ _id: habitId, user: userId });
    if (!habit) return;

    // Get all checkins for this habit
    const checkins = await Checkin.find({
      habit: habitId,
      user: userId
    }).sort({ date: -1 });

    // Calculate current streak
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < checkins.length; i++) {
      const checkinDate = new Date(checkins[i].date);
      checkinDate.setHours(0, 0, 0, 0);
      
      const daysDiff = Math.floor((today - checkinDate) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === i && checkins[i].completed) {
        currentStreak++;
      } else {
        break;
      }
    }

    // Calculate longest streak
    let longestStreak = 0;
    let tempStreak = 0;

    for (const checkin of checkins) {
      if (checkin.completed) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    }

    // Update habit
    await Habit.findByIdAndUpdate(habitId, {
      currentStreak,
      longestStreak,
      totalCompletions: checkins.filter(c => c.completed).length
    });
  } catch (error) {
    console.error('Update habit stats error:', error);
  }
};

module.exports = {
  createOrUpdateCheckin,
  getCheckins,
  getCheckinsByDate,
  deleteCheckin
};

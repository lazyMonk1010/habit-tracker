const { validationResult } = require('express-validator');
const User = require('../models/User');
const Follow = require('../models/Follow');
const Checkin = require('../models/Checkin');
const Habit = require('../models/Habit');

// Search users
const searchUsers = async (req, res) => {
  try {
    const { query, page = 1, limit = 10 } = req.query;
    
    if (!query || query.trim().length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }

    const searchRegex = new RegExp(query.trim(), 'i');
    const skip = (page - 1) * limit;

    const users = await User.find({
      $and: [
        { _id: { $ne: req.user._id } }, // Exclude current user
        { isPublic: true }, // Only public profiles
        {
          $or: [
            { username: searchRegex },
            { firstName: searchRegex },
            { lastName: searchRegex }
          ]
        }
      ]
    })
    .select('username firstName lastName avatar bio followers following')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ followers: -1 });

    // Check if current user is following each user
    const userIds = users.map(user => user._id);
    const follows = await Follow.find({
      follower: req.user._id,
      following: { $in: userIds }
    });

    const followMap = {};
    follows.forEach(follow => {
      followMap[follow.following.toString()] = true;
    });

    const usersWithFollowStatus = users.map(user => ({
      ...user.toObject(),
      isFollowing: !!followMap[user._id.toString()]
    }));

    res.json({
      users: usersWithFollowStatus,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: usersWithFollowStatus.length
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error during user search' });
  }
};

// Follow a user
const followUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    // Check if user exists and is public
    const userToFollow = await User.findById(userId);
    if (!userToFollow) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!userToFollow.isPublic) {
      return res.status(403).json({ message: 'Cannot follow private user' });
    }

    // Check if already following
    const existingFollow = await Follow.findOne({
      follower: req.user._id,
      following: userId
    });

    if (existingFollow) {
      return res.status(400).json({ message: 'Already following this user' });
    }

    // Create follow relationship
    const follow = new Follow({
      follower: req.user._id,
      following: userId
    });

    await follow.save();

    // Update user follower/following counts
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'following': 1 }
    });

    await User.findByIdAndUpdate(userId, {
      $inc: { 'followers': 1 }
    });

    res.json({ message: 'Successfully followed user' });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ message: 'Server error during follow action' });
  }
};

// Unfollow a user
const unfollowUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const follow = await Follow.findOneAndDelete({
      follower: req.user._id,
      following: userId
    });

    if (!follow) {
      return res.status(404).json({ message: 'Follow relationship not found' });
    }

    // Update user follower/following counts
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'following': -1 }
    });

    await User.findByIdAndUpdate(userId, {
      $inc: { 'followers': -1 }
    });

    res.json({ message: 'Successfully unfollowed user' });
  } catch (error) {
    console.error('Unfollow user error:', error);
    res.status(500).json({ message: 'Server error during unfollow action' });
  }
};

// Get following list
const getFollowing = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const follows = await Follow.find({ follower: req.user._id })
      .populate('following', 'username firstName lastName avatar bio followers following')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const following = follows.map(follow => ({
      ...follow.following.toObject(),
      followedAt: follow.createdAt
    }));

    res.json({
      following,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: following.length
      }
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get followers list
const getFollowers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const follows = await Follow.find({ following: req.user._id })
      .populate('follower', 'username firstName lastName avatar bio followers following')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const followers = follows.map(follow => ({
      ...follow.follower.toObject(),
      followedAt: follow.createdAt
    }));

    res.json({
      followers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: followers.length
      }
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get friends activity feed
const getFriendsActivity = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    // Get list of followed users
    const follows = await Follow.find({ follower: req.user._id });
    const followingIds = follows.map(follow => follow.following);

    if (followingIds.length === 0) {
      return res.json({
        activities: [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: 0
        }
      });
    }

    // Get recent checkins from followed users
    const checkins = await Checkin.find({
      user: { $in: followingIds },
      completed: true
    })
    .populate('user', 'username firstName lastName avatar')
    .populate('habit', 'title color icon category')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ date: -1, createdAt: -1 });

    const activities = checkins.map(checkin => ({
      _id: checkin._id,
      type: 'checkin',
      user: checkin.user,
      habit: checkin.habit,
      date: checkin.date,
      mood: checkin.mood,
      notes: checkin.notes,
      createdAt: checkin.createdAt
    }));

    res.json({
      activities,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: activities.length
      }
    });
  } catch (error) {
    console.error('Get friends activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user profile (public)
const getUserProfile = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username }).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.isPublic) {
      return res.status(403).json({ message: 'User profile is private' });
    }

    // Check if current user is following this user
    const isFollowing = await Follow.findOne({
      follower: req.user._id,
      following: user._id
    });

    // Get user's public habits
    const habits = await Habit.find({
      user: user._id,
      isPublic: true,
      isActive: true
    }).select('title description category color icon currentStreak longestStreak totalCompletions');

    res.json({
      user: {
        ...user.toObject(),
        isFollowing: !!isFollowing
      },
      habits
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  searchUsers,
  followUser,
  unfollowUser,
  getFollowing,
  getFollowers,
  getFriendsActivity,
  getUserProfile
};

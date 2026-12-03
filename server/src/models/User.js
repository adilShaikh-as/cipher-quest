const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never return password in queries by default
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    currentRank: {
      type: String,
      enum: ['Bronze', 'Silver', 'Gold', 'Diamond', 'Master', 'Arcane'],
      default: 'Bronze',
    },
    rankStars: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    promotionEligible: {
      type: Boolean,
      default: false,
    },
    xp: {
      type: Number,
      default: 0,
    },
    competitiveScore: {
      type: Number,
      default: 0,
    },
    completedMissions: [
      {
        mission: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Mission',
        },
        missionStars: {
          type: Number,
          min: 1,
          max: 3,
          default: 1,
        },
        completedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    solvedChallenges: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Challenge',
      },
    ],
    achievements: [
      {
        achievement: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Achievement',
        },
        unlockedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    avatar: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Index for fast leaderboard sorting
userSchema.index({ competitiveScore: -1, xp: -1 });

module.exports = mongoose.model('User', userSchema);
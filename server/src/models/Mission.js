const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Mission title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    story: {
      type: String,
      required: true,
    },
    realWorldScenario: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Expert'],
      default: 'Easy',
    },
    image: {
      type: String,
      default: '',
    },
    programmingConcepts: [
      {
        type: String,
      },
    ],
    xpReward: {
      type: Number,
      default: 200,
    },
    order: {
      type: Number,
      default: 1,
    },
    unlockCondition: {
      requiredRank: {
        type: String,
        enum: ['Bronze', 'Silver', 'Gold', 'Diamond', 'Master', 'Arcane'],
        default: 'Bronze',
      },
    },
    challenges: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Challenge',
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mission', missionSchema);
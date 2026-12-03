const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema(
  {
    input: {
      type: String,
      required: true,
    },
    expectedOutput: {
      type: String,
      required: true,
    },
    explanation: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const challengeSchema = new mongoose.Schema(
  {
    mission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mission',
      default: null, // Null if this is a standalone Rank Promotion Challenge
    },
    title: {
      type: String,
      required: [true, 'Challenge title is required'],
      trim: true,
    },
    problemStatement: {
      type: String,
      required: true,
    },
    realWorldContext: {
      type: String,
      default: '',
    },
    inputFormat: {
      type: String,
      required: true,
    },
    outputFormat: {
      type: String,
      required: true,
    },
    constraints: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Promotion'],
      default: 'Easy',
    },
    xpReward: {
      type: Number,
      default: 100,
    },
    isPromotionChallenge: {
      type: Boolean,
      default: false,
    },
    targetRank: {
      type: String,
      enum: ['Silver', 'Gold', 'Diamond', 'Master', 'Arcane', null],
      default: null,
    },
    sampleTestCases: [testCaseSchema],
    hiddenTestCases: {
      type: [testCaseSchema],
      select: false, // Security: never sent to frontend by default
    },
    starterCode: {
      c: { type: String, default: '#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}' },
      cpp: { type: String, default: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}' },
      java: { type: String, default: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}' },
      python: { type: String, default: '# Write your code here\n' },
      javascript: { type: String, default: '// Write your code here\n' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Challenge', challengeSchema);
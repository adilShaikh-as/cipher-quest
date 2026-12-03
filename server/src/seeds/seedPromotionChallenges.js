const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Challenge = require('../models/Challenge');

dotenv.config();

const promotionChallenges = [
  {
    title: 'Silver Promotion Trial: Cipher Shift Decoder',
    problemStatement:
      'You intercepted an encrypted uppercase string shifted forward by K positions in the English alphabet (Caesar Cipher). Given K and the encrypted string S, decode and print the original string.',
    realWorldContext:
      'Promotion Trial: Prove your command over modular arithmetic and character encoding to advance from Bronze to Silver.',
    inputFormat: 'First line: integer K (0 <= K <= 25). Second line: uppercase string S (A-Z only).',
    outputFormat: 'Print the decoded uppercase string.',
    constraints: '1 <= |S| <= 10^4',
    difficulty: 'Promotion',
    xpReward: 300,
    isPromotionChallenge: true,
    targetRank: 'Silver',
    sampleTestCases: [
      {
        input: '3\nKHOOR',
        expectedOutput: 'HELLO',
        explanation: 'Shifting each letter back by 3 turns KHOOR into HELLO.',
      },
    ],
    hiddenTestCases: [
      { input: '1\nBCD', expectedOutput: 'ABC' },
      { input: '3\nABC', expectedOutput: 'XYZ' },
    ],
  },
];

const seedPromotions = async () => {
  try {
    await connectDB();
    await Challenge.deleteMany({ isPromotionChallenge: true });
    await Challenge.insertMany(promotionChallenges);
    console.log('Successfully seeded Promotion Challenges!');
    process.exit(0);
  } catch (error) {
    console.error('Promotion seed error:', error.message);
    process.exit(1);
  }
};

seedPromotions();
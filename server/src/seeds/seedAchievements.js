const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Achievement = require('../models/Achievement');

dotenv.config();

const achievementsData = [
  {
    name: 'First Blood',
    description: 'Solve your very first coding challenge in the arena.',
    icon: 'zap',
    unlockCondition: 'SOLVE_1_CHALLENGE',
    xpBonus: 50,
  },
  {
    name: 'Mission Specialist',
    description: 'Complete your first full real-world mission.',
    icon: 'target',
    unlockCondition: 'COMPLETE_1_MISSION',
    xpBonus: 100,
  },
  {
    name: 'XP Hunter',
    description: 'Accumulate 500 or more Total XP.',
    icon: 'flame',
    unlockCondition: 'REACH_500_XP',
    xpBonus: 100,
  },
  {
    name: 'Rising Star',
    description: 'Earn at least 3 Rank Stars in your competitive tier.',
    icon: 'star',
    unlockCondition: 'EARN_3_STARS',
    xpBonus: 150,
  },
  {
    name: 'Silver Vanguard',
    description: 'Pass the Silver Promotion Trial and reach Silver Rank.',
    icon: 'shield',
    unlockCondition: 'REACH_SILVER_RANK',
    xpBonus: 250,
  },
];

const seedAchievements = async () => {
  try {
    await connectDB();
    await Achievement.deleteMany({});
    await Achievement.insertMany(achievementsData);
    console.log('Successfully seeded 5 Achievements!');
    process.exit(0);
  } catch (error) {
    console.error('Achievement seed error:', error.message);
    process.exit(1);
  }
};

seedAchievements();
const Achievement = require('../models/Achievement');
const User = require('../models/User');
const { checkAndUnlockAchievements } = require('../services/rewardService');

// @desc    Get all achievements with logged-in user's unlock status
// @route   GET /api/achievements
// @access  Private
const getAchievements = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    // Sync any achievements the player already qualifies for
    const synced = await checkAndUnlockAchievements(user);
    if (synced.length > 0) {
      await user.save();
    }

    const allAchievements = await Achievement.find({}).sort({ xpBonus: 1 });

    const unlockedMap = new Map();
    user.achievements.forEach((item) => {
      unlockedMap.set(item.achievement.toString(), item.unlockedAt);
    });

    const achievements = allAchievements.map((ach) => {
      const unlockedAt = unlockedMap.get(ach._id.toString()) || null;
      return {
        id: ach._id,
        name: ach.name,
        description: ach.description,
        icon: ach.icon,
        xpBonus: ach.xpBonus,
        unlocked: Boolean(unlockedAt),
        unlockedAt,
      };
    });

    const unlockedCount = achievements.filter((a) => a.unlocked).length;

    res.status(200).json({
      success: true,
      unlockedCount,
      totalCount: achievements.length,
      achievements,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAchievements };
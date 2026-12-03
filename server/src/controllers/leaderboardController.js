const User = require('../models/User');
require('../models/Mission');
require('../models/Achievement');

// @desc    Get global leaderboard (top 50 players)
// @route   GET /api/leaderboard
// @access  Private
const getLeaderboard = async (req, res, next) => {
  try {
    const players = await User.find({ role: 'student' })
      .sort({ competitiveScore: -1, xp: -1, createdAt: 1 })
      .limit(50)
      .select(
        'name username currentRank rankStars xp competitiveScore completedMissions achievements createdAt'
      );

    const leaderboard = players.map((player, index) => ({
      position: index + 1,
      id: player._id,
      name: player.name,
      username: player.username,
      currentRank: player.currentRank,
      rankStars: player.rankStars,
      xp: player.xp,
      competitiveScore: player.competitiveScore,
      completedMissionsCount: player.completedMissions?.length || 0,
      achievementsCount: player.achievements?.length || 0,
    }));

    res.status(200).json({
      success: true,
      count: leaderboard.length,
      leaderboard,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get public player profile by username
// @route   GET /api/leaderboard/profile/:username
// @access  Private
const getPlayerProfile = async (req, res, next) => {
  try {
    const username = req.params.username.toLowerCase().trim();

    const player = await User.findOne({ username })
      .select(
        'name username currentRank rankStars xp competitiveScore completedMissions solvedChallenges achievements createdAt'
      )
      .populate('completedMissions.mission', 'title slug category difficulty')
      .populate('achievements.achievement', 'name description icon');

    if (!player) {
      res.status(404);
      throw new Error('Player not found');
    }

    // Calculate player's global leaderboard rank
    const higherRankedCount = await User.countDocuments({
      role: 'student',
      $or: [
        { competitiveScore: { $gt: player.competitiveScore } },
        { competitiveScore: player.competitiveScore, xp: { $gt: player.xp } },
      ],
    });

    res.status(200).json({
      success: true,
      profile: {
        ...player.toObject(),
        globalPosition: higherRankedCount + 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeaderboard, getPlayerProfile };
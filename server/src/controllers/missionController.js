const Mission = require('../models/Mission');
require('../models/Challenge');

// @desc    Get all active missions
// @route   GET /api/missions
// @access  Private
const getAllMissions = async (req, res, next) => {
  try {
    const missions = await Mission.find({ isActive: true })
      .sort({ order: 1 })
      .populate('challenges', 'title difficulty xpReward');

    res.status(200).json({
      success: true,
      count: missions.length,
      missions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single mission by slug
// @route   GET /api/missions/:slug
// @access  Private
const getMissionBySlug = async (req, res, next) => {
  try {
    const mission = await Mission.findOne({ slug: req.params.slug, isActive: true }).populate(
      'challenges',
      'title difficulty xpReward realWorldContext'
    );

    if (!mission) {
      res.status(404);
      throw new Error('Mission not found');
    }

    res.status(200).json({
      success: true,
      mission,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllMissions, getMissionBySlug };
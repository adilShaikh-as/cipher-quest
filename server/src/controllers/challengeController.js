const Challenge = require('../models/Challenge');
require('../models/Mission');
const { RANK_ORDER } = require('../services/rewardService');

// @desc    Get single challenge by ID (without hidden test cases)
// @route   GET /api/challenges/:id
// @access  Private
const getChallengeById = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id).populate(
      'mission',
      'title slug category'
    );

    if (!challenge) {
      res.status(404);
      throw new Error('Challenge not found');
    }

    res.status(200).json({
      success: true,
      challenge,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get the Promotion Challenge for the user's next rank
// @route   GET /api/challenges/promotion/next
// @access  Private
const getNextPromotionChallenge = async (req, res, next) => {
  try {
    const currentIndex = RANK_ORDER.indexOf(req.user.currentRank);
    const nextRank = RANK_ORDER[currentIndex + 1];

    if (!nextRank) {
      res.status(400);
      throw new Error('You have already reached the highest rank (Arcane)!');
    }

    const challenge = await Challenge.findOne({
      isPromotionChallenge: true,
      targetRank: nextRank,
    });

    if (!challenge) {
      res.status(404);
      throw new Error(`Promotion challenge for ${nextRank} not found`);
    }

    res.status(200).json({
      success: true,
      challenge,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getChallengeById, getNextPromotionChallenge };
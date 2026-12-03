const express = require('express');
const router = express.Router();
const {
  getChallengeById,
  getNextPromotionChallenge,
} = require('../controllers/challengeController');
const { protect } = require('../middleware/authMiddleware');

router.get('/promotion/next', protect, getNextPromotionChallenge);
router.get('/:id', protect, getChallengeById);

module.exports = router;
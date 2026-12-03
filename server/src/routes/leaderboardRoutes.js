const express = require('express');
const router = express.Router();
const {
  getLeaderboard,
  getPlayerProfile,
} = require('../controllers/leaderboardController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getLeaderboard);
router.get('/profile/:username', protect, getPlayerProfile);

module.exports = router;
const express = require('express');
const router = express.Router();
const {
  runCode,
  submitCode,
  getMySubmissions,
} = require('../controllers/submissionController');
const { protect } = require('../middleware/authMiddleware');
const { submissionLimiter } = require('../middleware/rateLimiter');

router.post('/run', protect, submissionLimiter, runCode);
router.post('/submit', protect, submissionLimiter, submitCode);
router.get('/challenge/:challengeId', protect, getMySubmissions);

module.exports = router;
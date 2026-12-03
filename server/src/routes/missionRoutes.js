const express = require('express');
const router = express.Router();
const { getAllMissions, getMissionBySlug } = require('../controllers/missionController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getAllMissions);
router.get('/:slug', protect, getMissionBySlug);

module.exports = router;
const express = require('express');
const router = express.Router();
const { createMission, startMission, completeMission, getMissions } = require('../controllers/missionController');
const { protect } = require('../middlewares/authMiddleware');

// Two-phase mission lifecycle
router.post('/start', protect, startMission);
router.post('/complete', protect, completeMission);

// Legacy: single-shot completed mission
router.post('/', protect, createMission);

// Fetch all missions
router.get('/', protect, getMissions);

module.exports = router;

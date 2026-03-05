const express = require('express');
const router = express.Router();
const { createMission, getMissions } = require('../controllers/missionController');
const { protect } = require('../middlewares/authMiddleware');

// Use protect middleware if we want to secure it, but for demo dashboard it might just need to be open
// Opting to inject protect just in case, but frontend must send token. Wait, if it's sent from AmbulanceMap we might need a token.
// To keep things simple and ensure it works out of the box with the frontend dashboard API structure, we will use open routes for now or protected if user prefers.
// Let's use protect since we have it, frontend uses JWT heavily.

router.get('/', protect, getMissions);
router.post('/', protect, createMission);

module.exports = router;

const express = require('express');
const router = express.Router();
const { startAmbulanceRoute, getActiveCorridor } = require('../controllers/ambulanceController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// Only allow Admin, Traffic Police, or Ambulance roles to trigger corridors
router.post('/start-route', protect, authorize('Admin', 'Traffic Police', 'ambulance'), startAmbulanceRoute);
router.get('/active', protect, getActiveCorridor);

module.exports = router;

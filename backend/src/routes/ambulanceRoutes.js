const express = require('express');
const router = express.Router();
const { startAmbulanceRoute, getActiveCorridor, getAmbulanceRoute, completeAmbulanceRoute, updatePosition } = require('../controllers/ambulanceController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// Only allow Admin, Traffic Police, or Ambulance roles to trigger corridors
router.post('/start-route', protect, authorize('Admin', 'Traffic Police', 'ambulance'), startAmbulanceRoute);
router.post('/get-route', protect, authorize('Admin', 'Traffic Police', 'ambulance'), getAmbulanceRoute);
router.post('/update-position', protect, authorize('Admin', 'Traffic Police', 'ambulance'), updatePosition);
router.post('/complete-route', protect, authorize('Admin', 'Traffic Police', 'ambulance'), completeAmbulanceRoute);
router.get('/active', protect, getActiveCorridor);

module.exports = router;

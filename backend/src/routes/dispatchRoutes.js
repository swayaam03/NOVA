const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const {
    getAmbulances,
    getRecommendation,
    assignAmbulance
} = require('../controllers/dispatchController');

// Get all ambulances with live status
router.get('/ambulances', protect, authorize('Admin', 'Traffic Police', 'ambulance'), getAmbulances);

// Get smart recommendation for a request
router.get('/recommend/:requestId', protect, authorize('Admin', 'Traffic Police', 'ambulance'), getRecommendation);

// Assign an ambulance to a request
router.post('/assign/:requestId', protect, authorize('Admin', 'Traffic Police', 'ambulance'), assignAmbulance);

module.exports = router;

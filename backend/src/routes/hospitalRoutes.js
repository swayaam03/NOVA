const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const { getHospitals } = require('../controllers/hospitalController');

// Admin & Ambulance: view all hospitals with live stats
router.get('/', protect, authorize('Admin', 'Traffic Police', 'ambulance'), getHospitals);

module.exports = router;

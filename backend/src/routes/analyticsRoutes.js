const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// Base Route: /api/analytics

// All analytics routes are highly restricted to only Admins
router.use(protect);
router.use(authorize('Admin'));

router.get('/overview', analyticsController.getOverview);
router.get('/lane-distribution', analyticsController.getLaneDistribution);
router.get('/emergency-distribution', analyticsController.getEmergencyDistribution);
router.get('/traffic-trend', analyticsController.getTrafficTrend);

module.exports = router;

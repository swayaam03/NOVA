const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const {
    createRequest,
    getPendingRequests,
    acceptRequest,
    rejectRequest,
    getAllRequests,
    getMyRequests,
    getRequestsByUser,
    updateRequestStatus,
    getActiveMission
} = require('../controllers/requestController');

// People: create requests and check own status
router.post('/', protect, authorize('People'), createRequest);
router.get('/my', protect, authorize('People'), getMyRequests);
router.get('/user/:userId', protect, authorize('People', 'Admin'), getRequestsByUser);

// Ambulance: view pending, active mission, and accept/reject/update status
router.get('/pending', protect, authorize('Admin', 'ambulance', 'Traffic Police'), getPendingRequests);
router.get('/active', protect, authorize('ambulance'), getActiveMission);
router.post('/:id/accept', protect, authorize('ambulance'), acceptRequest);
router.post('/:id/reject', protect, authorize('ambulance'), rejectRequest);
router.post('/:id/status', protect, authorize('ambulance'), updateRequestStatus);

// Admin, Ambulance, Traffic Police: view all requests
router.get('/', protect, authorize('Admin', 'ambulance', 'Traffic Police'), getAllRequests);

module.exports = router;

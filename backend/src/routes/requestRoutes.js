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
    updateRequestStatus
} = require('../controllers/requestController');

// People: create requests and check own status
router.post('/', protect, authorize('People'), createRequest);
router.get('/my', protect, authorize('People'), getMyRequests);

// Ambulance: view pending and accept/reject/update status
router.get('/pending', protect, authorize('ambulance'), getPendingRequests);
router.post('/:id/accept', protect, authorize('ambulance'), acceptRequest);
router.post('/:id/reject', protect, authorize('ambulance'), rejectRequest);
router.post('/:id/status', protect, authorize('ambulance'), updateRequestStatus);

// Admin: view all requests
router.get('/', protect, authorize('Admin'), getAllRequests);

module.exports = router;

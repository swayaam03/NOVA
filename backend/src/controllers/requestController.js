const AmbulanceRequest = require('../models/AmbulanceRequest');
const { sendAmbulanceRequestEmail } = require('../services/emailService');

// @desc    Create a new ambulance request (People role)
// @route   POST /api/requests
// @access  People
exports.createRequest = async (req, res) => {
    try {
        const { patientName, illness, hospital, pickupLocation } = req.body;

        if (!patientName || !illness || !hospital || !pickupLocation) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const request = await AmbulanceRequest.create({
            requestId: `REQ-${Date.now()}`,
            patientName,
            illness,
            hospital,
            pickupLocation,
            requestedBy: req.user._id,
            status: 'PENDING',
        });

        // Emit socket event to ambulance dashboards
        const io = req.app.get('io');
        if (io) {
            io.emit('request:new', request);
        }

        // Send admin email notification asynchronously
        sendAmbulanceRequestEmail(request).catch(err =>
            console.error('Request email error:', err)
        );

        res.status(201).json(request);
    } catch (error) {
        console.error('Error creating request:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all pending requests (for ambulance dashboard)
// @route   GET /api/requests/pending
// @access  ambulance
exports.getPendingRequests = async (req, res) => {
    try {
        const requests = await AmbulanceRequest.find({ status: 'PENDING' })
            .populate('requestedBy', 'name email')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Accept a request (ambulance driver)
// @route   POST /api/requests/:id/accept
// @access  ambulance
exports.acceptRequest = async (req, res) => {
    try {
        const request = await AmbulanceRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.status !== 'PENDING') {
            return res.status(400).json({ message: 'Request is no longer pending' });
        }

        request.status = 'ACCEPTED';
        request.acceptedBy = req.user._id;
        request.assignedAmbulance = req.body.ambulanceId || 'AMB-001';
        await request.save();

        // Notify the requesting user
        const io = req.app.get('io');
        if (io) {
            io.emit('request:accepted', request);
            io.emit('request:statusUpdate', { requestId: request.requestId, status: 'ACCEPTED', ambulanceId: request.assignedAmbulance });
        }

        res.json(request);
    } catch (error) {
        console.error('Error accepting request:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reject a request
// @route   POST /api/requests/:id/reject
// @access  ambulance
exports.rejectRequest = async (req, res) => {
    try {
        const request = await AmbulanceRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        request.status = 'REJECTED';
        await request.save();

        const io = req.app.get('io');
        if (io) {
            io.emit('request:rejected', request);
            io.emit('request:statusUpdate', { requestId: request.requestId, status: 'REJECTED' });
        }

        res.json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all requests (Admin views)
// @route   GET /api/requests
// @access  Admin
exports.getAllRequests = async (req, res) => {
    try {
        const requests = await AmbulanceRequest.find()
            .populate('requestedBy', 'name email')
            .populate('acceptedBy', 'name email')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get own request status (People polls)
// @route   GET /api/requests/my
// @access  People
exports.getMyRequests = async (req, res) => {
    try {
        const requests = await AmbulanceRequest.find({ requestedBy: req.user._id })
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get request history by userId
// @route   GET /api/requests/user/:userId
// @access  People, Admin
exports.getRequestsByUser = async (req, res) => {
    try {
        console.log(`[Backend] Fetching history for user: ${req.params.userId}`);
        console.log(`[Backend] Requested by user (role: ${req.user.role}): ${req.user._id}`);

        // Only allow users to view their own requests unless admin
        if (req.user.role !== 'Admin' && req.user._id.toString() !== req.params.userId) {
            console.warn(`[Backend] Unauthorized access attempt by ${req.user._id} to ${req.params.userId}`);
            return res.status(403).json({ message: 'Not authorized to view these requests' });
        }
        
        const requests = await AmbulanceRequest.find({ requestedBy: req.params.userId })
            .sort({ createdAt: -1 });
        
        console.log(`[Backend] Found ${requests.length} requests`);
        res.json(requests);
    } catch (error) {
        console.error('[Backend] Error in getRequestsByUser:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update request status (EN_ROUTE, COMPLETED)
// @route   POST /api/requests/:id/status
// @access  ambulance
exports.updateRequestStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['EN_ROUTE', 'COMPLETED'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status. Use EN_ROUTE or COMPLETED.' });
        }

        const request = await AmbulanceRequest.findById(req.params.id);
        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        request.status = status;
        await request.save();

        const io = req.app.get('io');
        if (io) {
            io.emit('request:statusUpdate', {
                requestId: request.requestId,
                status: status,
                ambulanceId: request.assignedAmbulance
            });
        }

        res.json(request);
    } catch (error) {
        console.error('Error updating request status:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get the most recent active (ACCEPTED/EN_ROUTE) request
// @route   GET /api/requests/active
// @access  ambulance
exports.getActiveMission = async (req, res) => {
    try {
        const activeRequest = await AmbulanceRequest.findOne({
            status: { $in: ['ACCEPTED', 'EN_ROUTE'] }
        })
            .sort({ updatedAt: -1 })
            .populate('requestedBy', 'name email');

        if (!activeRequest) {
            return res.json(null);
        }

        res.json(activeRequest);
    } catch (error) {
        console.error('Error fetching active mission:', error);
        res.status(500).json({ message: error.message });
    }
};

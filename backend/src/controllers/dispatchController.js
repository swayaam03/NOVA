const AmbulanceRequest = require('../models/AmbulanceRequest');

// Known locations with coordinates (mirrors frontend LOCATIONS)
const LOCATIONS = [
    { id: 'andheri', name: 'Andheri Hospital', coords: [19.1136, 72.8697] },
    { id: 'bandra', name: 'Bandra Clinic', coords: [19.0596, 72.8295] },
    { id: 'dadar', name: 'Dadar General', coords: [19.0176, 72.8438] },
    { id: 'colaba', name: 'Colaba Emergency', coords: [18.9067, 72.8147] },
    { id: 'cst', name: 'CST Medical Hub', coords: [18.9398, 72.8354] },
];

// Fleet of ambulances with base locations
const AMBULANCE_FLEET = [
    { id: 'AMB-001', baseLocation: 'Andheri Hospital', coords: [19.1136, 72.8697], status: 'available' },
    { id: 'AMB-002', baseLocation: 'Bandra Clinic', coords: [19.0596, 72.8295], status: 'available' },
    { id: 'AMB-003', baseLocation: 'Dadar General', coords: [19.0176, 72.8438], status: 'available' },
    { id: 'AMB-004', baseLocation: 'Colaba Emergency', coords: [18.9067, 72.8147], status: 'available' },
    { id: 'AMB-005', baseLocation: 'CST Medical Hub', coords: [18.9398, 72.8354], status: 'available' },
    { id: 'AMB-006', baseLocation: 'Andheri Hospital', coords: [19.1200, 72.8500], status: 'available' },
    { id: 'AMB-007', baseLocation: 'Dadar General', coords: [19.0200, 72.8500], status: 'available' },
    { id: 'AMB-008', baseLocation: 'Bandra Clinic', coords: [19.0650, 72.8350], status: 'available' },
];

// Haversine distance in km
function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Traffic level simulation based on distance
function getTrafficLevel(distance) {
    if (distance < 3) return 'Low';
    if (distance < 8) return 'Medium';
    return 'High';
}

// @desc    Get all ambulances with availability status
// @route   GET /api/dispatch/ambulances
// @access  Admin, ambulance
exports.getAmbulances = async (req, res) => {
    try {
        // Find ambulances currently on active requests
        const activeRequests = await AmbulanceRequest.find({
            status: { $in: ['ACCEPTED', 'EN_ROUTE'] },
            assignedAmbulance: { $ne: null }
        });

        const busyAmbulanceIds = activeRequests.map(r => r.assignedAmbulance);

        const fleet = AMBULANCE_FLEET.map(amb => ({
            ...amb,
            status: busyAmbulanceIds.includes(amb.id) ? 'busy' : 'available',
            currentMission: activeRequests.find(r => r.assignedAmbulance === amb.id)?.requestId || null,
        }));

        res.json(fleet);
    } catch (error) {
        console.error('Error fetching ambulances:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get smart recommendation for a specific request
// @route   GET /api/dispatch/recommend/:requestId
// @access  Admin, ambulance
exports.getRecommendation = async (req, res) => {
    try {
        const request = await AmbulanceRequest.findById(req.params.requestId);
        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Get pickup location coords
        const pickupLoc = LOCATIONS.find(l => l.name === request.pickupLocation);
        if (!pickupLoc) {
            return res.status(400).json({ message: 'Unknown pickup location' });
        }

        // Find busy ambulances
        const activeRequests = await AmbulanceRequest.find({
            status: { $in: ['ACCEPTED', 'EN_ROUTE'] },
            assignedAmbulance: { $ne: null }
        });
        const busyIds = activeRequests.map(r => r.assignedAmbulance);

        // Score each available ambulance
        const candidates = AMBULANCE_FLEET
            .filter(amb => !busyIds.includes(amb.id))
            .map(amb => {
                const distance = haversineDistance(
                    pickupLoc.coords[0], pickupLoc.coords[1],
                    amb.coords[0], amb.coords[1]
                );
                const traffic = getTrafficLevel(distance);
                const trafficMultiplier = traffic === 'Low' ? 1 : traffic === 'Medium' ? 1.4 : 2.0;
                const eta = Math.round((distance / 40) * 60 * trafficMultiplier); // minutes at ~40km/h avg

                return {
                    ...amb,
                    distance: Math.round(distance * 10) / 10,
                    traffic,
                    eta,
                    score: distance * trafficMultiplier, // Lower is better
                    status: 'available',
                };
            })
            .sort((a, b) => a.score - b.score);

        const recommended = candidates[0] || null;
        const reason = recommended
            ? `Closest available unit (${recommended.distance} km) with ${recommended.traffic.toLowerCase()} traffic — ETA ${recommended.eta} min`
            : 'No ambulances currently available';

        res.json({
            request,
            recommended,
            alternatives: candidates.slice(1, 4),
            reason,
        });
    } catch (error) {
        console.error('Error generating recommendation:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auto-assign recommended ambulance to request
// @route   POST /api/dispatch/assign/:requestId
// @access  Admin, ambulance
exports.assignAmbulance = async (req, res) => {
    try {
        const { ambulanceId } = req.body;
        const request = await AmbulanceRequest.findById(req.params.requestId);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.status !== 'PENDING') {
            return res.status(400).json({ message: 'Request is no longer pending' });
        }

        request.status = 'ACCEPTED';
        request.assignedAmbulance = ambulanceId;
        request.acceptedBy = req.user._id;
        await request.save();

        // Emit socket events
        const io = req.app.get('io');
        if (io) {
            io.emit('request:accepted', request);
            io.emit('request:statusUpdate', {
                requestId: request.requestId,
                status: 'ACCEPTED',
                ambulanceId: ambulanceId
            });
            io.emit('dispatch:assigned', {
                requestId: request.requestId,
                ambulanceId,
                // Include full request data so ambulance Dashboard can auto-route
                _id: request._id,
                pickupLocation: request.pickupLocation,
                hospital: request.hospital,
                patientName: request.patientName,
                illness: request.illness,
            });
        }

        res.json({ message: 'Ambulance assigned successfully', request });
    } catch (error) {
        console.error('Error assigning ambulance:', error);
        res.status(500).json({ message: error.message });
    }
};

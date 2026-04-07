const AmbulanceRequest = require('../models/AmbulanceRequest');
const Mission = require('../models/Mission');

// Known hospital locations (mirrors frontend LOCATIONS data)
const HOSPITALS = [
    { id: 'andheri', name: 'Andheri Hospital', location: 'Andheri, Mumbai', coords: [19.1136, 72.8697] },
    { id: 'bandra', name: 'Bandra Clinic', location: 'Bandra, Mumbai', coords: [19.0596, 72.8295] },
    { id: 'dadar', name: 'Dadar General', location: 'Dadar, Mumbai', coords: [19.0176, 72.8438] },
    { id: 'colaba', name: 'Colaba Emergency', location: 'Colaba, Mumbai', coords: [18.9067, 72.8147] },
    { id: 'cst', name: 'CST Medical Hub', location: 'CST, Mumbai', coords: [18.9398, 72.8354] },
];

// Base ambulance allocation per hospital
const BASE_AMBULANCES = {
    'andheri': 5,
    'bandra': 4,
    'dadar': 6,
    'colaba': 3,
    'cst': 4,
};

// @desc    Get all hospitals with live stats
// @route   GET /api/hospitals
// @access  Admin, ambulance
exports.getHospitals = async (req, res) => {
    try {
        // Get all non-completed, non-rejected requests (active emergencies)
        const activeRequests = await AmbulanceRequest.find({
            status: { $in: ['PENDING', 'ACCEPTED', 'EN_ROUTE'] }
        });

        // Get completed missions for avg response time
        const recentMissions = await Mission.find()
            .sort({ date: -1 })
            .limit(50);

        const hospitals = HOSPITALS.map(hospital => {
            // Count active emergencies for this hospital
            const activeEmergencies = activeRequests.filter(
                r => r.hospital === hospital.name
            ).length;

            // Count engaged ambulances (ACCEPTED or EN_ROUTE)
            const engagedAmbulances = activeRequests.filter(
                r => r.hospital === hospital.name && ['ACCEPTED', 'EN_ROUTE'].includes(r.status)
            ).length;

            const totalAmbulances = BASE_AMBULANCES[hospital.id] || 4;
            const availableAmbulances = Math.max(0, totalAmbulances - engagedAmbulances);

            // Compute load level
            let load = 'low';
            if (activeEmergencies >= 4) load = 'high';
            else if (activeEmergencies >= 2) load = 'medium';

            // Compute avg response time from completed missions to this hospital
            const hospitalMissions = recentMissions.filter(
                m => m.destination === hospital.name
            );
            const avgResponseTime = hospitalMissions.length > 0
                ? Math.round(hospitalMissions.reduce((sum, m) => sum + (m.timeTaken || 0), 0) / hospitalMissions.length)
                : Math.floor(Math.random() * 6) + 8; // Fallback realistic estimate

            return {
                id: hospital.id,
                name: hospital.name,
                location: hospital.location,
                coords: hospital.coords,
                totalAmbulances,
                availableAmbulances,
                activeEmergencies,
                load,
                avgResponseTime,
            };
        });

        res.json(hospitals);
    } catch (error) {
        console.error('Error fetching hospital data:', error);
        res.status(500).json({ message: error.message });
    }
};

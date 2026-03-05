const Mission = require('../models/Mission');

// @desc    Create a new mission history record
// @route   POST /api/missions
// @access  Private (or Public depending on system arch)
const createMission = async (req, res) => {
    try {
        const {
            missionId,
            source,
            destination,
            distance,
            timeTaken,
            signalsCleared,
            normalETA,
            optimizedETA,
            timeSaved,
            status
        } = req.body;

        if (!missionId || !source || !destination) {
            return res.status(400).json({ message: 'Missing core mission details' });
        }

        const mission = await Mission.create({
            missionId,
            source,
            destination,
            distance,
            timeTaken,
            signalsCleared,
            normalETA,
            optimizedETA,
            timeSaved,
            status
        });

        res.status(201).json(mission);
    } catch (error) {
        console.error('Error creating mission:', error);
        res.status(500).json({ message: 'Server error while saving mission' });
    }
};

// @desc    Get all missions
// @route   GET /api/missions
// @access  Private (or Public)
const getMissions = async (req, res) => {
    try {
        // Fetch missions, highest ID first (latest usually)
        const missions = await Mission.find({}).sort({ date: -1 });
        res.status(200).json(missions);
    } catch (error) {
        console.error('Error fetching missions:', error);
        res.status(500).json({ message: 'Server error fetching missions' });
    }
};

module.exports = {
    createMission,
    getMissions
};

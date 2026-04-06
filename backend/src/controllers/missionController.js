const Mission = require('../models/Mission');
const { sendMissionStartEmail, sendMissionCompletionEmail } = require('../services/emailService');

// @desc    Start a new mission (route just generated)
// @route   POST /api/missions/start
// @access  Private
const startMission = async (req, res) => {
    try {
        const { source, destination, distance, normalETA, optimizedETA, ambulanceId } = req.body;

        if (!source || !destination) {
            return res.status(400).json({ message: 'Source and destination are required' });
        }

        const missionId = `M-${Date.now()}`;

        const mission = await Mission.create({
            missionId,
            ambulanceId: ambulanceId || 'AMB-001',
            source,
            destination,
            distance: distance || 0,
            normalETA: normalETA || 0,
            optimizedETA: optimizedETA || 0,
            status: 'In Progress',
            startTime: new Date()
        });

        // Get socket.io instance
        const io = req.app.get('io');
        if (io) {
            io.emit('mission:started', mission);
        }

        // Send email asynchronously
        sendMissionStartEmail(mission).catch(err => console.error('Email error:', err));

        res.status(201).json(mission);
    } catch (error) {
        console.error('Error starting mission:', error);
        res.status(500).json({ message: 'Server error while starting mission' });
    }
};

// @desc    Complete an existing mission
// @route   POST /api/missions/complete
// @access  Private
const completeMission = async (req, res) => {
    try {
        const { missionId, signalsCleared, timeSaved, timeTaken } = req.body;

        if (!missionId) {
            return res.status(400).json({ message: 'missionId is required' });
        }

        const mission = await Mission.findOne({ missionId });
        if (!mission) {
            return res.status(404).json({ message: 'Mission not found' });
        }

        mission.status = 'Completed';
        mission.signalsCleared = signalsCleared || 0;
        mission.timeSaved = timeSaved || 0;
        mission.timeTaken = timeTaken || 0;
        mission.endTime = new Date();

        await mission.save();

        // Get socket.io instance and emit
        const io = req.app.get('io');
        if (io) {
            io.emit('mission:completed', mission);
        }

        // Send completion email asynchronously
        sendMissionCompletionEmail(mission).catch(err => console.error('Completion email error:', err));

        res.status(200).json(mission);
    } catch (error) {
        console.error('Error completing mission:', error);
        res.status(500).json({ message: 'Server error while completing mission' });
    }
};

// @desc    Create a completed mission (legacy single-shot)
// @route   POST /api/missions
// @access  Private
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
            status: status || 'Completed',
            startTime: new Date(),
            endTime: new Date()
        });

        res.status(201).json(mission);
    } catch (error) {
        console.error('Error creating mission:', error);
        res.status(500).json({ message: 'Server error while saving mission' });
    }
};

// @desc    Get all missions
// @route   GET /api/missions
// @access  Private
const getMissions = async (req, res) => {
    try {
        const missions = await Mission.find({}).sort({ date: -1 });
        res.status(200).json(missions);
    } catch (error) {
        console.error('Error fetching missions:', error);
        res.status(500).json({ message: 'Server error fetching missions' });
    }
};

module.exports = {
    createMission,
    startMission,
    completeMission,
    getMissions
};

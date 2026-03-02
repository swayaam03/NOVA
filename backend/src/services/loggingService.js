const ManualOverrideLog = require('../models/ManualOverrideLog');
const TrafficSnapshot = require('../models/TrafficSnapshot');
const EmergencyEvent = require('../models/EmergencyEvent');

const logModeTransition = (oldMode, newMode) => {
    const timestamp = new Date().toISOString();
    console.log(`[MODE TRANSITION] ${timestamp}: ${oldMode} -> ${newMode}`);
};

const logManualOverride = async (overrideData) => {
    try {
        const { laneId, triggeredBy, role, startTime, endTime, durationSeconds } = overrideData;

        const logEntry = new ManualOverrideLog({
            laneId,
            triggeredBy,
            role,
            startTime,
            endTime,
            durationSeconds
        });

        await logEntry.save();
        console.log(`[DB Log] Successfully logged manual override for lane ${laneId} by ${role}. Duration: ${durationSeconds}s`);
    } catch (error) {
        console.error('[DB Log Error] Failed to log manual override:', error.message);
    }
};

const saveTrafficSnapshot = async (lanes, activeLane, systemStatus, mode, mlData = {}) => {
    try {
        const snapshot = new TrafficSnapshot({
            lanes,
            activeLane,
            systemStatus,
            mode,
            mlInferenceTime: mlData.inferenceTimeMs || 0,
            framesProcessed: mlData.framesProcessed || 0
        });
        await snapshot.save();
        console.log(`[DB Log] Saved traffic snapshot. Active Lane: ${activeLane}`);
    } catch (error) {
        console.error('[DB Log Error] Failed to save traffic snapshot:', error.message);
    }
};

const logEmergencyStart = async (laneId, vehicleCountAtDetection) => {
    try {
        const emergency = new EmergencyEvent({
            laneId,
            vehicleCountAtDetection
        });
        const savedEvent = await emergency.save();
        console.log(`[DB Log] Emergency detected on Lane ${laneId}. Started tracking.`);
        return savedEvent._id; // Return ID for tracking memory map
    } catch (error) {
        console.error('[DB Log Error] Failed to log emergency start:', error.message);
        return null;
    }
};

const logEmergencyEnd = async (eventId, resolvedBy = 'ai') => {
    try {
        if (!eventId) return;

        await EmergencyEvent.findByIdAndUpdate(eventId, {
            clearedAt: new Date(),
            resolvedBy
        });
        console.log(`[DB Log] Emergency ${eventId} resolved by ${resolvedBy}. Cleared.`);
    } catch (error) {
        console.error('[DB Log Error] Failed to log emergency end:', error.message);
    }
};

module.exports = {
    logManualOverride,
    saveTrafficSnapshot,
    logEmergencyStart,
    logEmergencyEnd,
    logModeTransition
};

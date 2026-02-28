const ManualOverrideLog = require('../models/ManualOverrideLog');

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

module.exports = {
    logManualOverride
};

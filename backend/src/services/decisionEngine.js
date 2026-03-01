const { getMode, MANUAL_OVERRIDE_MODE, EMERGENCY_MODE, AI_MODE } = require('./modeManager');

const applyManualOverride = (lanesData, overrideLaneId) => {
    // Force the overridden lane to green, others to red
    return lanesData.map(lane => ({
        ...lane,
        signal: lane.id === overrideLaneId ? 'green' : 'red'
    }));
};

const applyEmergencyLogic = (lanesData) => {
    // Highest emergency count wins
    const emergencies = lanesData.filter(l => l.emergency);
    emergencies.sort((a, b) => b.count - a.count);
    const targetGreenId = emergencies.length > 0 ? emergencies[0].id : null;

    if (!targetGreenId) return applyCongestionLogic(lanesData);

    return lanesData.map(lane => ({
        ...lane,
        signal: lane.id === targetGreenId ? 'green' : 'red'
    }));
};

const applyCongestionLogic = (lanesData) => {
    // Highest density count wins
    const sorted = [...lanesData].sort((a, b) => b.count - a.count);
    const targetGreenId = sorted[0].id;

    return lanesData.map(lane => ({
        ...lane,
        signal: lane.id === targetGreenId ? 'green' : 'red'
    }));
};

const evaluateLanes = (lanesData, overrideLaneId = null) => {
    const currentMode = getMode();

    switch (currentMode) {
        case MANUAL_OVERRIDE_MODE:
            if (!overrideLaneId) return applyCongestionLogic(lanesData); // fallback
            return applyManualOverride(lanesData, overrideLaneId);

        case EMERGENCY_MODE:
            return applyEmergencyLogic(lanesData);

        case AI_MODE:
        default:
            return applyCongestionLogic(lanesData);
    }
};

module.exports = {
    evaluateLanes,
    applyManualOverride,
    applyEmergencyLogic,
    applyCongestionLogic
};

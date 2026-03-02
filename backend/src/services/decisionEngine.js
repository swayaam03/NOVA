const { getMode, MANUAL_OVERRIDE_MODE, EMERGENCY_MODE, AI_MODE } = require('./modeManager');

let mlLaneData = [
    { id: 1, count: 0, density: 'LOW', emergency: false },
    { id: 2, count: 0, density: 'LOW', emergency: false },
    { id: 3, count: 0, density: 'LOW', emergency: false },
    { id: 4, count: 0, density: 'LOW', emergency: false }
];

const processMLInput = ({ vehicleCount, ambulanceDetected }) => {
    mlLaneData = mlLaneData.map(lane => {
        // We assign the processed video data to Lane 1, keeping others at 0.
        if (lane.id === 1) {
            let density = 'LOW';
            if (vehicleCount >= 30 && vehicleCount <= 60) density = 'MEDIUM';
            if (vehicleCount > 60) density = 'HIGH';
            return { id: 1, count: vehicleCount, density, emergency: ambulanceDetected };
        } else {
            return { id: lane.id, count: 0, density: 'LOW', emergency: false };
        }
    });
};

const getMLLaneData = () => mlLaneData;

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
    applyCongestionLogic,
    processMLInput,
    getMLLaneData
};

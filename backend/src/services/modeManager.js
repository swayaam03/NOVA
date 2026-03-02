const { logModeTransition } = require('./loggingService');

const AI_MODE = 'AI_MODE';
const EMERGENCY_MODE = 'EMERGENCY_MODE';
const GREEN_CORRIDOR_MODE = 'GREEN_CORRIDOR_MODE';
const MANUAL_OVERRIDE_MODE = 'MANUAL_OVERRIDE_MODE';

let currentMode = AI_MODE;

// Keep track of underlying states to allow reverting properly
let isEmergencyActive = false;
let isGreenCorridorActive = false;
let isManualOverrideActive = false;

const getMode = () => currentMode;

const setMode = (newMode, options = {}) => {
    const previousMode = currentMode;

    if (newMode === MANUAL_OVERRIDE_MODE) {
        if (options.action === 'start') {
            isManualOverrideActive = true;
            currentMode = MANUAL_OVERRIDE_MODE;
        } else if (options.action === 'end') {
            isManualOverrideActive = false;
            // Revert logic
            if (isGreenCorridorActive) {
                currentMode = GREEN_CORRIDOR_MODE;
            } else if (isEmergencyActive) {
                currentMode = EMERGENCY_MODE;
            } else {
                currentMode = AI_MODE;
            }
        }
    } else if (newMode === GREEN_CORRIDOR_MODE) {
        if (options.action === 'start' || !options.action) {
            isGreenCorridorActive = true;
            if (!isManualOverrideActive) {
                currentMode = GREEN_CORRIDOR_MODE;
            }
        } else if (options.action === 'end') {
            isGreenCorridorActive = false;
            if (!isManualOverrideActive) {
                if (isEmergencyActive) {
                    currentMode = EMERGENCY_MODE;
                } else {
                    currentMode = AI_MODE;
                }
            }
        }
    } else if (newMode === EMERGENCY_MODE) {
        if (options.action === 'start') {
            isEmergencyActive = true;
            // Only switch to emergency if manual override and green corridor is not active
            if (!isManualOverrideActive && !isGreenCorridorActive) {
                currentMode = EMERGENCY_MODE;
            }
        } else if (options.action === 'end') {
            isEmergencyActive = false;
            // Revert logic
            if (!isManualOverrideActive && !isGreenCorridorActive) {
                currentMode = AI_MODE;
            }
        }
    }

    if (previousMode !== currentMode) {
        logModeTransition(previousMode, currentMode);
    }
};

module.exports = {
    AI_MODE,
    EMERGENCY_MODE,
    GREEN_CORRIDOR_MODE,
    MANUAL_OVERRIDE_MODE,
    getMode,
    setMode
};

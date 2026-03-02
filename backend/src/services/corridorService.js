const { getCityGraph } = require('./cityGraph');
const { setMode, GREEN_CORRIDOR_MODE, AI_MODE } = require('./modeManager');
const GreenCorridorEvent = require('../models/GreenCorridorEvent');

let corridorState = {
    corridorActive: false,
    route: [],
    ambulancePosition: null,
    nextIntersection: null,
    triggeredBy: null,
    startTime: null,
    intervalId: null
};

const getCorridorState = () => corridorState;

const startCorridor = async (route, triggeredBy) => {
    if (corridorState.corridorActive) {
        throw new Error("A Green Corridor is already active.");
    }

    if (!route || route.length < 2) {
        throw new Error("Invalid route. Needs at least two intersections.");
    }

    console.log(`[GREEN CORRIDOR] Activating corridor for route: ${route.join(" -> ")}`);

    corridorState = {
        corridorActive: true,
        route: route,
        ambulancePosition: route[0],
        nextIntersection: route[1],
        triggeredBy: triggeredBy,
        startTime: Date.now(),
        intervalId: null
    };

    // Override ModeManager
    setMode(GREEN_CORRIDOR_MODE);

    // Create DB Entry
    await GreenCorridorEvent.create({
        triggeredBy,
        startIntersection: route[0],
        endIntersection: route[route.length - 1],
        route,
        startTime: corridorState.startTime
    });

    // Simulate Ambulance Movement every 10 seconds for now
    corridorState.intervalId = setInterval(() => {
        advanceAmbulance();
    }, 10000);
};

const advanceAmbulance = async () => {
    if (!corridorState.corridorActive) return;

    const route = corridorState.route;
    const currentIndex = route.indexOf(corridorState.ambulancePosition);

    console.log(`[GREEN CORRIDOR] Ambulance moving from ${corridorState.ambulancePosition} to ${corridorState.nextIntersection}`);

    if (currentIndex >= route.length - 2) {
        // Reached the end!
        corridorState.ambulancePosition = route[route.length - 1];
        corridorState.nextIntersection = null;
        await clearCorridor();
    } else {
        // Still moving
        corridorState.ambulancePosition = route[currentIndex + 1];
        corridorState.nextIntersection = route[currentIndex + 2];
    }
};

const clearCorridor = async () => {
    console.log(`[GREEN CORRIDOR] Ambulance reached destination. Clearing corridor.`);
    clearInterval(corridorState.intervalId);

    const endTime = Date.now();
    const durationSeconds = Math.round((endTime - corridorState.startTime) / 1000);

    // Update DB
    await GreenCorridorEvent.findOneAndUpdate(
        { startTime: corridorState.startTime, status: 'active' },
        { endTime, durationSeconds, status: 'cleared' }
    );

    // Reset State
    corridorState = {
        corridorActive: false,
        route: [],
        ambulancePosition: null,
        nextIntersection: null,
        triggeredBy: null,
        startTime: null,
        intervalId: null
    };

    // Restore Mode to AI
    setMode(AI_MODE);
};

module.exports = {
    getCorridorState,
    startCorridor,
    clearCorridor
};

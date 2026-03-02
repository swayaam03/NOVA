const jwt = require('jsonwebtoken');
const { logManualOverride, saveTrafficSnapshot, logEmergencyStart, logEmergencyEnd } = require('./loggingService');
const { setMode, getMode, MANUAL_OVERRIDE_MODE, EMERGENCY_MODE, GREEN_CORRIDOR_MODE, AI_MODE } = require('./modeManager');
const { evaluateLanes, getMLLaneData, getMLMetrics } = require('./decisionEngine');
const { getCityGraph, updateCitySignals } = require('./cityGraph');
const { getCorridorState } = require('./corridorService');

let currentGreenLaneId = null;
let previousGreenLaneId = null; // Track to prevent duplicate snapshots
let overrideLaneId = null;
let overrideTimer = null;

// Track active emergencies: Map of laneId -> emergencyEventId
const activeEmergencies = new Map();

const applyManualOverride = (laneId, token, io) => {
    console.log(`Attempting manual override for Lane ${laneId}...`);
    try {
        // 1. Verify JWT securely
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 2. Enforce Role-Based Access Control
        if (decoded.role !== 'admin' && decoded.role !== 'police') {
            console.log(`[Override Denied] User role '${decoded.role}' is not authorized.`);
            return; // Reject silently or emit error
        }

        console.log(`[Override Approved] Authorized by ${decoded.role} (User: ${decoded.id})`);

        // 3. Clear any existing timer to reset the 10 seconds
        if (overrideTimer) clearTimeout(overrideTimer);

        const startTime = new Date();

        // 4. Set Override Flags
        setMode(MANUAL_OVERRIDE_MODE, { action: 'start' });
        overrideLaneId = laneId;
        currentGreenLaneId = laneId;

        // 5. Set timer to resume intelligent logic after 10 seconds
        overrideTimer = setTimeout(() => {
            console.log('Manual override expired. Resuming intelligent auto-algorithm...');
            setMode(MANUAL_OVERRIDE_MODE, { action: 'end' });
            overrideLaneId = null;

            const endTime = new Date();
            const durationSeconds = Math.round((endTime.getTime() - startTime.getTime()) / 1000);

            logManualOverride({
                laneId,
                triggeredBy: decoded.id,
                role: decoded.role,
                startTime,
                endTime,
                durationSeconds
            });
        }, 10000);

    } catch (err) {
        console.log('[Override Denied] Invalid JWT Token.', err.message);
    }
};

const startSimulation = (io) => {
    console.log('Starting Phase 8 System Mode Architecture Simulation...');

    setInterval(async () => {
        let lanesData = [];
        let maxCount = 0;

        if (process.env.ML_MODE === 'true') {
            lanesData = getMLLaneData();
            lanesData.forEach(lane => {
                if (lane.count > maxCount) maxCount = lane.count;
            });
        } else {
            // 1. Generate structural data for all 4 lanes
            for (let i = 1; i <= 4; i++) {
                const count = Math.floor(Math.random() * 101); // 0-100
                let density = 'LOW';
                if (count >= 30 && count <= 60) density = 'MEDIUM';
                if (count > 60) density = 'HIGH';
                const isEmergency = Math.random() < 0.1;

                if (count > maxCount) maxCount = count;

                lanesData.push({
                    id: i,
                    count,
                    density,
                    emergency: isEmergency,
                });
            }
        }

        // 2. Track Emergency Events
        let previousEmergenciesCount = activeEmergencies.size;

        for (const lane of lanesData) {
            const isCurrentlyTracked = activeEmergencies.has(lane.id);

            if (lane.emergency && !isCurrentlyTracked) {
                // Emergency started
                const eventId = await logEmergencyStart(lane.id, lane.count);
                if (eventId) activeEmergencies.set(lane.id, eventId);
            } else if (!lane.emergency && isCurrentlyTracked) {
                // Emergency ended explicitly or organically
                const eventId = activeEmergencies.get(lane.id);
                const currentMode = getMode();
                const resolvedBy = (currentMode === MANUAL_OVERRIDE_MODE && overrideLaneId === lane.id) ? 'manual' : 'ai';
                await logEmergencyEnd(eventId, resolvedBy);
                activeEmergencies.delete(lane.id);
            }
        }

        // Manage Emergency Mode State based on tracked emergencies
        if (previousEmergenciesCount === 0 && activeEmergencies.size > 0) {
            setMode(EMERGENCY_MODE, { action: 'start' });
        } else if (previousEmergenciesCount > 0 && activeEmergencies.size === 0) {
            setMode(EMERGENCY_MODE, { action: 'end' });
        }

        const currentMode = getMode();
        let systemStatus = 'optimal';
        if (currentMode === MANUAL_OVERRIDE_MODE) systemStatus = 'manual_override';
        else if (currentMode === GREEN_CORRIDOR_MODE) systemStatus = 'green_corridor';
        else if (currentMode === EMERGENCY_MODE) systemStatus = 'emergency';
        else if (maxCount > 70) systemStatus = 'high_load';

        // 3. Evaluate Decision Engine
        const evaluatedLanes = evaluateLanes(lanesData, overrideLaneId);
        let targetGreenLane = evaluatedLanes.find(l => l.signal === 'green');

        // 3.5. Phase 10 City Graph Updates
        const corridorState = getCorridorState();
        if (currentMode === GREEN_CORRIDOR_MODE && corridorState.corridorActive) {
            // Force the target green lane to be the ambulance's next path logically.
            // (Mocking integration for local Node "E" vs broader array)
            // Normally we'd map nextIntersection to a specific lane ID (1-4). 
            targetGreenLane = evaluatedLanes.find(l => l.id === 1); // Mock mapping for single-node View
        }

        const targetGreenId = targetGreenLane ? targetGreenLane.id : null;

        // Update all 16 node signals
        updateCitySignals(corridorState);

        // Broadcast City Update Payload
        io.emit('cityUpdate', {
            intersections: Object.values(getCityGraph()),
            corridorState
        });

        // Phase 4: Handle Transition / Broadcasting
        const { activeAmbulanceLane } = getMLMetrics();
        if (currentMode === MANUAL_OVERRIDE_MODE) {
            io.emit('laneUpdate', { lanes: evaluatedLanes, systemStatus, activeAmbulanceLane });
            if (previousGreenLaneId !== overrideLaneId) {
                saveTrafficSnapshot(evaluatedLanes, overrideLaneId, systemStatus, 'manual', getMLMetrics());
                previousGreenLaneId = overrideLaneId;
            }
            return; // Skip normal intelligent logic
        }

        if (!currentGreenLaneId || currentGreenLaneId === targetGreenId) {
            currentGreenLaneId = targetGreenId;
            io.emit('laneUpdate', { lanes: evaluatedLanes, systemStatus, activeAmbulanceLane });

            if (previousGreenLaneId !== currentGreenLaneId) {
                saveTrafficSnapshot(evaluatedLanes, currentGreenLaneId, systemStatus, currentMode === EMERGENCY_MODE ? 'emergency_ai' : 'intelligent', getMLMetrics());
                previousGreenLaneId = currentGreenLaneId;
            }
        } else {
            // Yellow Transition Phase
            const yellowPhaseLanes = lanesData.map(lane => ({
                ...lane,
                signal: lane.id === currentGreenLaneId ? 'yellow' : 'red'
            }));
            io.emit('laneUpdate', { lanes: yellowPhaseLanes, systemStatus, activeAmbulanceLane });

            setTimeout(() => {
                const futureMode = getMode();
                if (futureMode === MANUAL_OVERRIDE_MODE) return; // Abort transition if manual override interrupted it

                // Re-evaluate to ensure we are setting the right green after yellow
                const finalLanes = evaluateLanes(lanesData, overrideLaneId);
                const finalGreen = finalLanes.find(l => l.signal === 'green');
                const finalTargetId = finalGreen ? finalGreen.id : targetGreenId;

                currentGreenLaneId = finalTargetId;
                io.emit('laneUpdate', { lanes: finalLanes, systemStatus, activeAmbulanceLane });

                if (previousGreenLaneId !== currentGreenLaneId) {
                    saveTrafficSnapshot(finalLanes, currentGreenLaneId, systemStatus, futureMode === EMERGENCY_MODE ? 'emergency_ai' : 'intelligent', getMLMetrics());
                    previousGreenLaneId = currentGreenLaneId;
                }
            }, 2000);
        }
    }, 4000);
};

module.exports = { startSimulation, applyManualOverride };

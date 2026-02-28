const jwt = require('jsonwebtoken');
const { logManualOverride } = require('./loggingService');

let currentGreenLaneId = null;
let overrideActive = false;
let overrideLaneId = null;
let overrideTimer = null;

/**
 * Priority 1: Emergency override (Highest count wins ties)
 * Priority 2: Congestion optimization (Highest count wins)
 */
const decideTargetGreen = (lanes) => {
    const emergencies = lanes.filter(l => l.emergency);
    if (emergencies.length > 0) {
        emergencies.sort((a, b) => b.count - a.count);
        return emergencies[0].id;
    }
    const sorted = [...lanes].sort((a, b) => b.count - a.count);
    return sorted[0].id;
};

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
        overrideActive = true;
        overrideLaneId = laneId;
        currentGreenLaneId = laneId;

        // 5. Instantly force the broadcast (Wait for next tick to generate counts, but force signals now)
        // Note: To keep things simple without caching lane states globally, we'll let the next tick handle the broadcast, 
        // or we can emit a placeholder. The tick happens every 4 seconds anyway. But to be responsive, we can emit 
        // a basic shell structured layout immediately.

        // 6. Set timer to resume intelligent logic after 10 seconds
        overrideTimer = setTimeout(() => {
            console.log('Manual override expired. Resuming intelligent auto-algorithm...');
            overrideActive = false;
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
    console.log('Starting Phase 3B/4 Intelligent & Override Traffic Simulation...');

    setInterval(() => {
        const lanesData = [];
        let maxCount = 0;
        let hasEmergency = false;

        // 1. Generate structural data for all 4 lanes
        for (let i = 1; i <= 4; i++) {
            const count = Math.floor(Math.random() * 101); // 0-100
            let density = 'LOW';
            if (count >= 30 && count <= 60) density = 'MEDIUM';
            if (count > 60) density = 'HIGH';
            const isEmergency = Math.random() < 0.1;

            if (count > maxCount) maxCount = count;
            if (isEmergency) hasEmergency = true;

            lanesData.push({
                id: i,
                count,
                density,
                emergency: isEmergency,
            });
        }

        let systemStatus = 'optimal';
        if (hasEmergency) systemStatus = 'emergency';
        else if (maxCount > 70) systemStatus = 'high_load';

        // Phase 4: Handle Manual Override Path
        if (overrideActive && overrideLaneId) {
            const forcedLanes = lanesData.map(lane => ({
                ...lane,
                signal: lane.id === overrideLaneId ? 'green' : 'red'
            }));

            io.emit('laneUpdate', { lanes: forcedLanes, systemStatus: 'manual_override' });
            return; // Skip normal intelligent logic
        }

        // Phase 3B: Handle Intelligent Auto-Algorithm Path
        const targetGreenId = decideTargetGreen(lanesData);

        if (!currentGreenLaneId || currentGreenLaneId === targetGreenId) {
            const emittedLanes = lanesData.map(lane => ({
                ...lane,
                signal: lane.id === targetGreenId ? 'green' : 'red'
            }));
            currentGreenLaneId = targetGreenId;
            io.emit('laneUpdate', { lanes: emittedLanes, systemStatus });
        } else {
            // Yellow Transition Phase
            const yellowPhaseLanes = lanesData.map(lane => ({
                ...lane,
                signal: lane.id === currentGreenLaneId ? 'yellow' : 'red'
            }));
            io.emit('laneUpdate', { lanes: yellowPhaseLanes, systemStatus });

            setTimeout(() => {
                if (overrideActive) return; // Abort transition if manual override interrupted it
                const greenPhaseLanes = lanesData.map(lane => ({
                    ...lane,
                    signal: lane.id === targetGreenId ? 'green' : 'red'
                }));
                currentGreenLaneId = targetGreenId;
                io.emit('laneUpdate', { lanes: greenPhaseLanes, systemStatus });
            }, 2000);
        }
    }, 4000);
};

module.exports = { startSimulation, applyManualOverride, decideTargetGreen };

/**
 * Decide which lane should get the Green signal based on Phase 3B Rules.
 * Rules:
 * - Priority 1: Emergency override (Highest count wins ties)
 * - Priority 2: Congestion optimization (Highest count wins)
 */
const decideTargetGreen = (lanes) => {
    // Priority 1: Check for emergencies
    const emergencies = lanes.filter(l => l.emergency);
    if (emergencies.length > 0) {
        // If multiple, sort descending by count and return highest
        emergencies.sort((a, b) => b.count - a.count);
        return emergencies[0].id;
    }

    // Priority 2: Optimize for highest congestion
    const sorted = [...lanes].sort((a, b) => b.count - a.count);
    return sorted[0].id;
};

const startSimulation = (io) => {
    console.log('Starting Phase 3B Intelligent Traffic Simulation...');

    let currentGreenLaneId = null;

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

            const isEmergency = Math.random() < 0.1; // 10% chance

            if (count > maxCount) maxCount = count;
            if (isEmergency) hasEmergency = true;

            lanesData.push({
                id: i,
                count,
                density,
                emergency: isEmergency,
                // signal is assigned intelligently below
            });
        }

        // 2. Compute dynamic System Status
        let systemStatus = 'optimal';
        if (hasEmergency) {
            systemStatus = 'emergency';
        } else if (maxCount > 70) {
            systemStatus = 'high_load';
        }

        // 3. Decide which lane deserves the Green light
        const targetGreenId = decideTargetGreen(lanesData);

        // 4. Handle state emission (with optional 2-second Yellow transition)
        if (!currentGreenLaneId || currentGreenLaneId === targetGreenId) {
            // No lane switch needed (or first run). Emit target green directly.
            const emittedLanes = lanesData.map(lane => ({
                ...lane,
                signal: lane.id === targetGreenId ? 'green' : 'red'
            }));

            currentGreenLaneId = targetGreenId;
            io.emit('laneUpdate', { lanes: emittedLanes, systemStatus });

        } else {
            // Lane switch detected: Trigger 2-second Yellow phase.

            // Step A: Emit Yellow phase (Old Green becomes Yellow, New Green waits on Red)
            const yellowPhaseLanes = lanesData.map(lane => ({
                ...lane,
                signal: lane.id === currentGreenLaneId ? 'yellow' : 'red'
            }));
            io.emit('laneUpdate', { lanes: yellowPhaseLanes, systemStatus });

            // Step B: Resolve to Green after 2 seconds
            setTimeout(() => {
                const greenPhaseLanes = lanesData.map(lane => ({
                    ...lane,
                    signal: lane.id === targetGreenId ? 'green' : 'red'
                }));

                currentGreenLaneId = targetGreenId;
                io.emit('laneUpdate', { lanes: greenPhaseLanes, systemStatus });

            }, 2000); // 2-second transition time
        }

    }, 4000); // Master simulation loop continues every 4 seconds
};

module.exports = { startSimulation, decideTargetGreen };

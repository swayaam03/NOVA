/**
 * Represents a Dynamic N x N City Grid
 */

const generateGrid = (size = 4) => {
    const grid = {};
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const idx = r * size + c;
            const id = alphabet[idx];

            const neighbors = [];
            if (r > 0) neighbors.push(alphabet[(r - 1) * size + c]); // Top
            if (r < size - 1) neighbors.push(alphabet[(r + 1) * size + c]); // Bottom
            if (c > 0) neighbors.push(alphabet[r * size + (c - 1)]); // Left
            if (c < size - 1) neighbors.push(alphabet[r * size + (c + 1)]); // Right

            // 8 lanes (2 per direction: North, South, East, West)
            const lanes = [
                { id: 'N1', signal: 'red' }, { id: 'N2', signal: 'red' },
                { id: 'S1', signal: 'red' }, { id: 'S2', signal: 'red' },
                { id: 'E1', signal: 'red' }, { id: 'E2', signal: 'red' },
                { id: 'W1', signal: 'red' }, { id: 'W2', signal: 'red' }
            ];

            grid[id] = {
                id,
                neighbors,
                currentSignalState: "red",
                lanes
            };
        }
    }
    return grid;
};

const intersections = generateGrid(4);

const getCityGraph = () => intersections;

const updateCitySignals = (corridorState) => {
    const isCorridorActive = corridorState && corridorState.corridorActive;

    // We only force green on the immediate *next* intersection the ambulance is approaching.
    const activeTargetId = isCorridorActive ? corridorState.nextIntersection : null;
    const currentId = isCorridorActive ? corridorState.ambulancePosition : null;

    Object.values(intersections).forEach(ix => {
        let shouldForceGreen = isCorridorActive && activeTargetId === ix.id && currentId;

        if (shouldForceGreen) {
            // Compute Direction
            // We need coords of current and next to find dx, dz
            // In a 4x4 grid A-P: index = row * 4 + col. 
            // We can derive row and col from char code.
            const size = 4;
            const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

            const currIdx = alphabet.indexOf(currentId);
            const currRow = Math.floor(currIdx / size);
            const currCol = currIdx % size;

            const nextIdx = alphabet.indexOf(activeTargetId);
            const nextRow = Math.floor(nextIdx / size);
            const nextCol = nextIdx % size;

            const dx = nextCol - currCol;
            const dz = nextRow - currRow;

            // Default all to red
            ix.currentSignalState = 'green';
            ix.lanes.forEach(l => l.signal = 'red');

            // Apply direction
            // Note: lanes are N1, N2 (0,1), S1,S2 (2,3), E1,E2 (4,5), W1,W2 (6,7)
            if (dz > 0) {
                // Moving South (from higher row to lower row equivalent). The face of the intersection getting approached is NORTH.
                // Approach is from North, so North lanes (idx 0, 1) get green
                ix.lanes[0].signal = 'green';
                ix.lanes[1].signal = 'green';
            } else if (dz < 0) {
                // Approach from South
                ix.lanes[2].signal = 'green';
                ix.lanes[3].signal = 'green';
            } else if (dx > 0) {
                // Moving East. Approach is from West.
                ix.lanes[6].signal = 'green';
                ix.lanes[7].signal = 'green';
            } else if (dx < 0) {
                // Moving West. Approach is from East.
                ix.lanes[4].signal = 'green';
                ix.lanes[5].signal = 'green';
            }

            return; // Skip AI ambient logic for this active node
        }

        // Ambient timer-based cycle (20 seconds total: 4 phases of 5s each (4s green, 1s yellow))
        const time = Date.now();
        const cycleLength = 20000;
        const phaseTime = time % cycleLength;

        let nState = 'red';
        let sState = 'red';
        let eState = 'red';
        let wState = 'red';

        if (phaseTime < 4000) {
            nState = 'green';
        } else if (phaseTime < 5000) {
            nState = 'yellow';
        } else if (phaseTime < 9000) {
            sState = 'green';
        } else if (phaseTime < 10000) {
            sState = 'yellow';
        } else if (phaseTime < 14000) {
            eState = 'green';
        } else if (phaseTime < 15000) {
            eState = 'yellow';
        } else if (phaseTime < 19000) {
            wState = 'green';
        } else {
            wState = 'yellow';
        }

        ix.lanes[0].signal = nState; // N
        ix.lanes[1].signal = nState; // N
        ix.lanes[2].signal = sState; // S
        ix.lanes[3].signal = sState; // S

        ix.lanes[4].signal = eState; // E
        ix.lanes[5].signal = eState; // E
        ix.lanes[6].signal = wState; // W
        ix.lanes[7].signal = wState; // W

        if (nState === 'green' || sState === 'green' || eState === 'green' || wState === 'green') {
            ix.currentSignalState = 'green';
        } else if (nState === 'yellow' || sState === 'yellow' || eState === 'yellow' || wState === 'yellow') {
            ix.currentSignalState = 'yellow';
        } else {
            ix.currentSignalState = 'red';
        }
    });
};

// Standard BFS for unweighted shortest path calculation (Dijkstra equivalent for equal weights)
const findShortestPath = (startId, endId) => {
    if (!intersections[startId] || !intersections[endId]) return null;
    if (startId === endId) return [startId];

    const queue = [[startId]];
    const visited = new Set([startId]);

    while (queue.length > 0) {
        const path = queue.shift();
        const node = path[path.length - 1];

        if (node === endId) return path;

        const neighbors = intersections[node].neighbors;
        for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                const newPath = [...path, neighbor];
                queue.push(newPath);
            }
        }
    }

    return null; // No path found
};

module.exports = {
    getCityGraph,
    findShortestPath,
    updateCitySignals
};

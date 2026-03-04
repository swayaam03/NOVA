/**
 * Built for CityGrid Phase 1-6 Architecture
 */

const SPACING = 180;

const generateGrid = () => {
    const grid = {};
    const size = 3;
    const alphabet = "ABCDEFGHI";

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const idx = r * size + c;
            const id = alphabet[idx];

            const neighbors = [];
            if (r > 0) neighbors.push(alphabet[(r - 1) * size + c]); // Top / North
            if (r < size - 1) neighbors.push(alphabet[(r + 1) * size + c]); // Bottom / South
            if (c > 0) neighbors.push(alphabet[r * size + (c - 1)]); // Left / West
            if (c < size - 1) neighbors.push(alphabet[r * size + (c + 1)]); // Right / East

            // Coordinates mapping center (1,1) -> (0,0)
            const x = (c - 1) * SPACING;
            const z = (r - 1) * SPACING;

            // Strict binary signals
            const signals = {
                north: 'RED',
                south: 'RED',
                east: 'RED',
                west: 'RED'
            };

            grid[id] = {
                id,
                x,
                z,
                neighbors,
                signals
            };
        }
    }
    return grid;
};

const intersections = generateGrid();

const getCityGraph = () => intersections;

const updateCitySignals = (corridorState) => {
    const isCorridorActive = corridorState && corridorState.corridorActive;
    const activeTargetId = isCorridorActive ? corridorState.nextIntersection : null;
    const currentId = isCorridorActive ? corridorState.ambulancePosition : null;

    Object.values(intersections).forEach(ix => {
        let shouldForceGreen = isCorridorActive && activeTargetId === ix.id && currentId;

        if (shouldForceGreen) {
            const currNode = intersections[currentId];
            const nextNode = intersections[activeTargetId];

            const dx = nextNode.x - currNode.x;
            const dz = nextNode.z - currNode.z;

            // Default all to red
            ix.signals.north = 'RED';
            ix.signals.south = 'RED';
            ix.signals.east = 'RED';
            ix.signals.west = 'RED';

            if (dz > 0) {
                // Moving +Z (South). Facing North side of next node
                ix.signals.north = 'GREEN';
            } else if (dz < 0) {
                // Moving -Z (North). Facing South side of next node
                ix.signals.south = 'GREEN';
            } else if (dx > 0) {
                // Moving +X (East). Facing West side
                ix.signals.west = 'GREEN';
            } else if (dx < 0) {
                // Moving -X (West). Facing East side
                ix.signals.east = 'GREEN';
            }
            return;
        }

        // Ambient timer-based cycle (16 seconds total: 8s green N/S, 8s green E/W)
        const time = Date.now();
        const cycleLength = 16000;
        const phaseTime = time % cycleLength;

        if (phaseTime < 8000) {
            ix.signals.north = 'GREEN';
            ix.signals.south = 'GREEN';
            ix.signals.east = 'RED';
            ix.signals.west = 'RED';
        } else {
            ix.signals.north = 'RED';
            ix.signals.south = 'RED';
            ix.signals.east = 'GREEN';
            ix.signals.west = 'GREEN';
        }
    });
};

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
    return null;
};

module.exports = {
    getCityGraph,
    findShortestPath,
    updateCitySignals
};

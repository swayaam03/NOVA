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
    const route = isCorridorActive ? corridorState.route : [];

    Object.values(intersections).forEach(ix => {
        let shouldForceGreen = isCorridorActive && route.includes(ix.id);

        if (shouldForceGreen) {
            ix.currentSignalState = 'green';
            ix.lanes.forEach(l => l.signal = 'green');
            return;
        }

        // Ambient random cycle (for visualization)
        if (Math.random() > 0.6) {
            const states = ['red', 'green', 'yellow'];
            const mainState = states[Math.floor(Math.random() * states.length)];
            ix.currentSignalState = mainState;

            // Independent lane variations
            ix.lanes.forEach((l) => {
                if (Math.random() > 0.4) l.signal = mainState;
                else l.signal = 'red';
            });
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

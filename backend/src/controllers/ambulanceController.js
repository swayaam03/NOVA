const { findShortestPath } = require('../services/cityGraph');
const { startCorridor, getCorridorState } = require('../services/corridorService');

const startAmbulanceRoute = async (req, res) => {
    const { startNode, endNode } = req.body;

    if (!startNode || !endNode) {
        return res.status(400).json({ message: "Please provide startNode and endNode" });
    }

    try {
        const route = findShortestPath(startNode, endNode);

        if (!route) {
            return res.status(404).json({ message: `No route found between ${startNode} and ${endNode}` });
        }

        await startCorridor(route, req.user._id);

        res.status(200).json({
            message: "Green corridor activated successfully",
            route: route,
            corridorState: getCorridorState()
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getActiveCorridor = async (req, res) => {
    res.status(200).json(getCorridorState());
};

module.exports = {
    startAmbulanceRoute,
    getActiveCorridor
};

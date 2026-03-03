const { findShortestPath } = require('../services/cityGraph');
const { startCorridor, getCorridorState, clearCorridor, updateAmbulancePosition } = require('../services/corridorService');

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

const getAmbulanceRoute = async (req, res) => {
    const { startNode, endNode } = req.body;

    if (!startNode || !endNode) {
        return res.status(400).json({ message: "Please provide startNode and endNode" });
    }

    try {
        const route = findShortestPath(startNode, endNode);

        if (!route) {
            return res.status(404).json({ message: `No route found between ${startNode} and ${endNode}` });
        }

        res.status(200).json({
            message: "Route fetched successfully",
            route: route
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const completeAmbulanceRoute = async (req, res) => {
    try {
        await clearCorridor();
        res.status(200).json({
            message: "Green corridor cleared successfully",
            corridorState: getCorridorState()
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updatePosition = async (req, res) => {
    const { currentNode, nextNode } = req.body;
    try {
        updateAmbulancePosition(currentNode, nextNode);
        res.status(200).json({
            message: "Position updated",
            corridorState: getCorridorState()
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    startAmbulanceRoute,
    getActiveCorridor,
    getAmbulanceRoute,
    completeAmbulanceRoute,
    updatePosition
};

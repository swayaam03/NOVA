const TrafficSnapshot = require('../models/TrafficSnapshot');
const SimulationRun = require('../models/SimulationRun');

/**
 * @route   GET /api/analytics/overview
 * @desc    Get high-level overview metrics (simulation-driven)
 * @access  Private/Admin
 */
exports.getOverview = async (req, res) => {
    try {
        // ── Simulation-Driven Metrics ──
        const totalSimulations = await SimulationRun.countDocuments();
        const ambulancesDetected = await SimulationRun.countDocuments({ emergencyDetected: true });

        // Sum total vehicles across all simulation runs
        const vehicleAgg = await SimulationRun.aggregate([
            { $group: { _id: null, totalVehicles: { $sum: '$totalVehicles' } } }
        ]);
        const totalVehicles = vehicleAgg.length > 0 ? vehicleAgg[0].totalVehicles : 0;

        // Find peak congestion lane (most frequent maxCongestionLane across runs)
        const peakLaneAgg = await SimulationRun.aggregate([
            { $group: { _id: '$maxCongestionLane', freq: { $sum: 1 } } },
            { $sort: { freq: -1 } },
            { $limit: 1 }
        ]);
        const peakLane = peakLaneAgg.length > 0 ? peakLaneAgg[0]._id : 'N/A';

        // ── ML / Traffic Snapshot Metrics (preserved from existing logic) ──
        const mlMetricsAgg = await TrafficSnapshot.aggregate([
            {
                $group: {
                    _id: null,
                    avgInferenceTime: { $avg: { $cond: [{ $gt: ['$mlInferenceTime', 0] }, '$mlInferenceTime', null] } },
                    totalFramesProcessed: { $sum: '$framesProcessed' }
                }
            }
        ]);

        const avgInferenceTime = mlMetricsAgg.length > 0 && mlMetricsAgg[0].avgInferenceTime
            ? Math.round(mlMetricsAgg[0].avgInferenceTime)
            : 0;

        const totalFramesProcessed = mlMetricsAgg.length > 0 ? mlMetricsAgg[0].totalFramesProcessed : 0;

        res.json({
            totalSimulations,
            totalVehicles,
            ambulancesDetected,
            peakLane,
            avgInferenceTime,
            totalFramesProcessed
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error computing analytics overview');
    }
};

/**
 * @route   GET /api/analytics/lane-distribution
 * @desc    Get vehicle counts per lane from simulation runs
 * @access  Private/Admin
 */
exports.getLaneDistribution = async (req, res) => {
    try {
        const distribution = await SimulationRun.aggregate([
            { $unwind: '$lanes' },
            {
                $group: {
                    _id: '$lanes.laneId',
                    count: { $avg: '$lanes.vehicleCount' }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const formattedDist = distribution.map(d => ({
            laneId: d._id,
            count: Math.round(d.count)
        }));

        res.json(formattedDist);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error fetching lane distribution');
    }
};

/**
 * @route   GET /api/analytics/emergency-distribution
 * @desc    Get emergency vs normal vehicle detection distribution for pie chart
 * @access  Private/Admin
 */
exports.getEmergencyDistribution = async (req, res) => {
    try {
        const totalRuns = await SimulationRun.countDocuments();
        const emergencyRuns = await SimulationRun.countDocuments({ emergencyDetected: true });
        const normalRuns = totalRuns - emergencyRuns;

        // Also calculate total vehicles in emergency vs normal runs
        const emergencyVehicleAgg = await SimulationRun.aggregate([
            { $match: { emergencyDetected: true } },
            { $group: { _id: null, total: { $sum: '$totalVehicles' } } }
        ]);
        const normalVehicleAgg = await SimulationRun.aggregate([
            { $match: { emergencyDetected: false } },
            { $group: { _id: null, total: { $sum: '$totalVehicles' } } }
        ]);

        const emergencyVehicles = emergencyVehicleAgg.length > 0 ? emergencyVehicleAgg[0].total : 0;
        const normalVehicles = normalVehicleAgg.length > 0 ? normalVehicleAgg[0].total : 0;

        res.json({
            byRuns: [
                { name: 'Emergency Runs', value: emergencyRuns },
                { name: 'Normal Runs', value: normalRuns }
            ],
            byVehicles: [
                { name: 'Emergency Vehicles', value: emergencyVehicles },
                { name: 'Normal Vehicles', value: normalVehicles }
            ]
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error computing emergency distribution');
    }
};

/**
 * @route   GET /api/analytics/traffic-trend
 * @desc    Get chronological traffic trend from simulation runs
 * @access  Private/Admin
 */
exports.getTrafficTrend = async (req, res) => {
    try {
        // Pull from SimulationRun history (most recent 20)
        const runs = await SimulationRun.find()
            .sort({ timestamp: -1 })
            .limit(20);

        // Reverse to chronological order
        runs.reverse();

        const trendData = runs.map(run => ({
            time: new Date(run.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            load: run.totalVehicles
        }));

        res.json(trendData);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error fetching traffic trend');
    }
};

const ManualOverrideLog = require('../models/ManualOverrideLog');
const EmergencyEvent = require('../models/EmergencyEvent');
const TrafficSnapshot = require('../models/TrafficSnapshot');

/**
 * @route   GET /api/analytics/overview
 * @desc    Get high-level overview metrics
 * @access  Private/Admin
 */
exports.getOverview = async (req, res) => {
    try {
        const totalOverrides = await ManualOverrideLog.countDocuments();

        // Match only cleared emergencies so we can calculate proper averages
        const emergencies = await EmergencyEvent.find({ clearedAt: { $exists: true } });
        const totalEmergencies = emergencies.length;

        let totalDurationMs = 0;
        emergencies.forEach(e => {
            const duration = e.clearedAt.getTime() - e.detectedAt.getTime();
            if (duration > 0) totalDurationMs += duration;
        });

        const avgEmergencyDuration = totalEmergencies > 0
            ? Math.round(totalDurationMs / totalEmergencies / 1000) // in seconds
            : 0;

        // Find most congested lane aggregately from traffic snapshots
        const laneDist = await TrafficSnapshot.aggregate([
            { $unwind: "$lanes" },
            { $group: { _id: "$lanes.id", avgCount: { $avg: "$lanes.count" } } },
            { $sort: { avgCount: -1 } },
            { $limit: 1 }
        ]);

        const peakLane = laneDist.length > 0 ? laneDist[0]._id : "N/A";

        // Metric 5: Average ML Inference time, Frame Processed (Sum)
        const mlMetricsAgg = await TrafficSnapshot.aggregate([
            {
                $group: {
                    _id: null,
                    avgInferenceTime: { $avg: { $cond: [{ $gt: ["$mlInferenceTime", 0] }, "$mlInferenceTime", null] } },
                    totalFramesProcessed: { $sum: "$framesProcessed" }
                }
            }
        ]);

        const avgInferenceTime = mlMetricsAgg.length > 0 && mlMetricsAgg[0].avgInferenceTime
            ? Math.round(mlMetricsAgg[0].avgInferenceTime)
            : 0;

        const totalFramesProcessed = mlMetricsAgg.length > 0 ? mlMetricsAgg[0].totalFramesProcessed : 0;

        res.json({
            totalOverrides,
            totalEmergencies,
            avgEmergencyDuration,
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
 * @desc    Get average vehicle counts per lane
 * @access  Private/Admin
 */
exports.getLaneDistribution = async (req, res) => {
    try {
        const distribution = await TrafficSnapshot.aggregate([
            { $unwind: "$lanes" },
            {
                $group: {
                    _id: "$lanes.id",
                    count: { $avg: "$lanes.count" } // average over all historical 4s blocks logged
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
 * @route   GET /api/analytics/override-by-role
 * @desc    Get counts of manual overrides segmented by role
 * @access  Private/Admin
 */
exports.getOverrideByRole = async (req, res) => {
    try {
        const roleData = await ManualOverrideLog.aggregate([
            {
                $group: {
                    _id: "$role",
                    count: { $sum: 1 }
                }
            }
        ]);

        const formattedRoles = roleData.map(r => ({
            role: r._id,
            count: r.count
        }));

        res.json(formattedRoles);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error computing override by role');
    }
};

/**
 * @route   GET /api/analytics/traffic-trend
 * @desc    Get chronological traffic trend based on total vehicles across all 4 lanes
 * @access  Private/Admin
 */
exports.getTrafficTrend = async (req, res) => {
    try {
        // Get the most recent 20 explicit snapshots
        const snapshots = await TrafficSnapshot.find()
            .sort({ timestamp: -1 })
            .limit(20);

        // Reverse to chronological
        snapshots.reverse();

        const trendData = snapshots.map(s => {
            const totalLoad = s.lanes.reduce((acc, lane) => acc + lane.count, 0);
            return {
                time: new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                load: totalLoad
            }
        });

        res.json(trendData);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error fetching traffic trend');
    }
}

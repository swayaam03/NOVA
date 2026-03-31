const mongoose = require('mongoose');

const LaneDataSchema = new mongoose.Schema({
    laneId: { type: Number, required: true },
    vehicleCount: { type: Number, required: true },
    density: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    signal: { type: String, enum: ['GREEN', 'YELLOW', 'RED'], required: true },
    emergency: { type: Boolean, default: false }
}, { _id: false });

const SimulationRunSchema = new mongoose.Schema({
    simulationId: {
        type: String,
        required: true,
        unique: true
    },
    lanes: [LaneDataSchema],
    totalVehicles: {
        type: Number,
        required: true
    },
    maxCongestionLane: {
        type: Number,
        required: true
    },
    emergencyDetected: {
        type: Boolean,
        default: false
    },
    emergencyLane: {
        type: Number,
        default: null
    },
    emergencyEvents: {
        type: Number,
        default: 0
    },
    priorityOverrides: {
        type: Number,
        default: 0
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('SimulationRun', SimulationRunSchema);

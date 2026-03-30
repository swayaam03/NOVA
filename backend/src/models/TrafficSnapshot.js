const mongoose = require('mongoose');

const LaneDataSchema = new mongoose.Schema({
    id: { type: Number, required: true },
    count: { type: Number, required: true },
    density: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    signal: { type: String, enum: ['green', 'yellow', 'red'], required: true },
    emergency: { type: Boolean, default: false }
}, { _id: false });

const TrafficSnapshotSchema = new mongoose.Schema({
    lanes: [LaneDataSchema],
    activeLane: {
        type: Number,
        required: true
    },
    systemStatus: {
        type: String,
        enum: ['optimal', 'high_load', 'emergency', 'manual_override'],
        required: true
    },
    mode: {
        type: String,
        enum: ['intelligent', 'manual', 'emergency_ai'],
        default: 'intelligent'
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    mlInferenceTime: {
        type: Number,
        default: 0
    },
    framesProcessed: {
        type: Number,
        default: 0
    }
});

module.exports = mongoose.model('TrafficSnapshot', TrafficSnapshotSchema);

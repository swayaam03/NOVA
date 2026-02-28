const mongoose = require('mongoose');

const EmergencyEventSchema = new mongoose.Schema({
    laneId: {
        type: Number,
        required: true
    },
    detectedAt: {
        type: Date,
        default: Date.now
    },
    clearedAt: {
        type: Date
    },
    vehicleCountAtDetection: {
        type: Number,
        required: true
    },
    resolvedBy: {
        type: String,
        enum: ['ai', 'manual'],
        default: 'ai'
    }
});

module.exports = mongoose.model('EmergencyEvent', EmergencyEventSchema);

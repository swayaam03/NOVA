const mongoose = require('mongoose');

const LaneDataSchema = new mongoose.Schema({
    laneId: { type: Number, required: true },
    vehicleCount: { type: Number, required: true },
    density: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    signal: { type: String, enum: ['GREEN', 'RED'], default: 'RED' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LaneData', LaneDataSchema, 'laneData');

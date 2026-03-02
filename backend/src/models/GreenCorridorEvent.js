const mongoose = require('mongoose');

const GreenCorridorEventSchema = new mongoose.Schema({
    triggeredBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    startIntersection: {
        type: String,
        required: true
    },
    endIntersection: {
        type: String,
        required: true
    },
    route: [{
        type: String
    }],
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: {
        type: Date
    },
    durationSeconds: {
        type: Number
    },
    status: {
        type: String,
        enum: ['active', 'cleared'],
        default: 'active'
    }
});

module.exports = mongoose.model('GreenCorridorEvent', GreenCorridorEventSchema);

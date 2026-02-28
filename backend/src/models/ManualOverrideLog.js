const mongoose = require('mongoose');

const manualOverrideLogSchema = new mongoose.Schema({
    laneId: {
        type: Number,
        required: true
    },
    triggeredBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    role: {
        type: String,
        required: true,
        enum: ['admin', 'police']
    },
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        required: true
    },
    durationSeconds: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ManualOverrideLog', manualOverrideLogSchema);

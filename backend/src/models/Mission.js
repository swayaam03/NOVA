const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema({
    missionId: {
        type: String,
        required: true,
        unique: true
    },
    ambulanceId: {
        type: String,
        default: 'AMB-001'
    },
    source: {
        type: String,
        required: true
    },
    destination: {
        type: String,
        required: true
    },
    distance: {
        type: Number, // in km
        default: 0
    },
    timeTaken: {
        type: Number, // in minutes
        default: 0
    },
    signalsCleared: {
        type: Number,
        default: 0
    },
    normalETA: {
        type: Number, // in minutes
        default: 0
    },
    optimizedETA: {
        type: Number, // in minutes
        default: 0
    },
    timeSaved: {
        type: Number, // in minutes
        default: 0
    },
    status: {
        type: String,
        enum: ['Completed', 'Cancelled', 'In Progress'],
        default: 'In Progress'
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: {
        type: Date
    },
    date: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Mission', missionSchema);

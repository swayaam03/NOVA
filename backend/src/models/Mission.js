const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema({
    missionId: {
        type: String,
        required: true,
        unique: true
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
        required: true
    },
    timeTaken: {
        type: Number, // in minutes
        required: true
    },
    signalsCleared: {
        type: Number,
        required: true
    },
    normalETA: {
        type: Number, // in minutes
    },
    optimizedETA: {
        type: Number, // in minutes
    },
    timeSaved: {
        type: Number, // in minutes
        required: true
    },
    status: {
        type: String,
        enum: ['Completed', 'Cancelled', 'In Progress'],
        default: 'Completed'
    },
    date: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Mission', missionSchema);

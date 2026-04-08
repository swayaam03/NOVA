const mongoose = require('mongoose');

const challanSchema = new mongoose.Schema({
    challanId: {
        type: String,
        required: true,
        unique: true
    },
    vehicleNumber: {
        type: String,
        required: true,
        uppercase: true,
        trim: true
    },
    vehicleType: {
        type: String,
        enum: ['Car', 'Bike', 'Bus', 'Truck', 'Auto', 'Unknown'],
        default: 'Unknown'
    },
    violationType: {
        type: String,
        required: true,
        default: 'Red Light Violation'
    },
    fine: {
        type: Number,
        required: true,
        default: 500
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    location: {
        type: String,
        default: 'Junction A — Main Signal'
    },
    status: {
        type: String,
        enum: ['UNPAID', 'PAID'],
        default: 'UNPAID'
    },
    snapshot: {
        type: String, // base64 encoded frame image
        default: null
    },
    videoTimestamp: {
        type: String, // e.g. "00:12"
        default: null
    },
    confidence: {
        type: Number, // AI confidence score 0-1
        default: null
    }
}, {
    timestamps: true
});

// Counter for unique ID generation during bulk operations
let challanCounter = 0;

// Auto-generate challanId before saving
challanSchema.pre('validate', function() {
    if (!this.challanId) {
        const prefix = 'CH';
        const timestamp = Date.now().toString(36).toUpperCase();
        const counter = (challanCounter++).toString(36).toUpperCase().padStart(3, '0');
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        this.challanId = `${prefix}-${timestamp}-${counter}-${random}`;
    }
});

module.exports = mongoose.model('Challan', challanSchema);

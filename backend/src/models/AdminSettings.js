const mongoose = require('mongoose');

const adminSettingsSchema = mongoose.Schema(
    {
        signalTimingMode: { type: String, default: 'auto' },
        defaultCycle: { type: Number, default: 60 },
        aiOptimization: { type: Boolean, default: true },
        congestionThreshold: { type: String, default: 'medium' },
        maxGreenDuration: { type: Number, default: 120 },
        emergencyOverride: { type: Boolean, default: true },
        autoGreenCorridor: { type: Boolean, default: true },
        activationDelay: { type: Number, default: 5 },
        ambulancePriority: { type: String, default: 'high' },
        refreshInterval: { type: Number, default: 30 },
        loggingLevel: { type: String, default: 'detailed' },
        storeHistory: { type: Boolean, default: true },
    },
    {
        timestamps: true,
    }
);

const AdminSettings = mongoose.model('AdminSettings', adminSettingsSchema);

module.exports = AdminSettings;

const mongoose = require('mongoose');

const ambulanceRequestSchema = new mongoose.Schema(
    {
        requestId: {
            type: String,
            required: true,
            unique: true,
        },
        patientName: {
            type: String,
            required: [true, 'Patient name is required'],
        },
        illness: {
            type: String,
            required: [true, 'Illness type is required'],
            enum: ['Heart Attack', 'Accident', 'Breathing Issue', 'Burns', 'Pregnancy', 'Stroke', 'Other'],
        },
        hospital: {
            type: String,
            required: [true, 'Hospital is required'],
        },
        pickupLocation: {
            type: String,
            required: [true, 'Pickup location is required'],
        },
        status: {
            type: String,
            enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'EN_ROUTE', 'COMPLETED'],
            default: 'PENDING',
        },
        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        assignedAmbulance: {
            type: String,
            default: null,
        },
        acceptedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        missionId: {
            type: String,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('AmbulanceRequest', ambulanceRequestSchema);

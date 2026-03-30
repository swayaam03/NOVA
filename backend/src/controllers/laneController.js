const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const { processSingleLaneInput } = require('../services/decisionEngine');
const LaneData = require('../models/LaneData');

const uploadLaneVideo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No video file provided.' });
        }

        const laneId = parseInt(req.body.laneId);
        if (isNaN(laneId)) {
            return res.status(400).json({ message: 'Valid laneId is required.' });
        }

        const formData = new FormData();
        formData.append('file', fs.createReadStream(req.file.path), {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
        });
        formData.append('lane_id', laneId.toString());

        // Forward to Python ML Service
        const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

        console.log(`Forwarding single-lane video ${req.file.originalname} for Lane ${laneId} to ML Service...`);
        const response = await axios.post(`${mlServiceUrl}/analyze-video`, formData, {
            headers: formData.getHeaders(),
        });

        // The ML service still returns 'lanes' array, but all vehicles are assigned to laneId.
        const { lanes } = response.data;
        const laneResult = lanes.find(l => l.laneId === laneId) || { vehicleCount: 0 };
        const vehicleCount = laneResult.vehicleCount;

        // Clean up the locally uploaded temp file from Node
        fs.unlinkSync(req.file.path);

        // Density Logic
        let density = 'LOW';
        if (vehicleCount >= 20 && vehicleCount <= 50) density = 'MEDIUM';
        if (vehicleCount > 50) density = 'HIGH';

        // Save to DB
        const laneDataEntry = await LaneData.create({
            laneId,
            vehicleCount,
            density,
            signal: 'RED' // default, simulation loop evaluates this dynamically
        });

        // Feed into Decision Engine
        processSingleLaneInput({ laneId, vehicleCount });

        res.status(200).json({
            message: 'Lane video analyzed successfully',
            data: {
                laneId,
                vehicleCount,
                density,
                dbId: laneDataEntry._id
            }
        });

    } catch (error) {
        console.error('Error analyzing lane video:', error.message);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ message: 'Failed to analyze lane video: ' + (error.response?.data?.detail || error.message) });
    }
};

module.exports = {
    uploadLaneVideo
};

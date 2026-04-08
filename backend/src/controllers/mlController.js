const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const { processMLInput } = require('../services/decisionEngine');

const analyzeVideo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No video file provided.' });
        }

        const formData = new FormData();
        formData.append('file', fs.createReadStream(req.file.path), {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
        });

        // Forward to Python ML Service
        const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

        console.log(`Forwarding video ${req.file.originalname} to ML Service...`);
        const response = await axios.post(`${mlServiceUrl}/analyze-video`, formData, {
            headers: formData.getHeaders(),
        });

        const { lanes, ambulanceDetected, ambulanceConfidence, activeAmbulanceLane, framesProcessed, inferenceTimeMs } = response.data;
        console.log(`ML Analysis Result: inferenceTime=${inferenceTimeMs}ms, ambulanceDetected=${ambulanceDetected}`);

        // Clean up the locally uploaded temp file from Node
        fs.unlinkSync(req.file.path);

        // Feed into Decision Engine
        if (process.env.ML_MODE === 'true') {
            processMLInput({ lanes, ambulanceDetected, ambulanceConfidence, activeAmbulanceLane, framesProcessed, inferenceTimeMs });
        }

        res.status(200).json({
            message: 'Video analyzed successfully',
            data: response.data
        });

    } catch (error) {
        console.error('Error analyzing video:', error.message);
        // Clean up temp file on error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ message: 'Failed to analyze video: ' + (error.response?.data?.detail || error.message) });
    }
};

// ─── NEW: Violation Detection via Gemini AI ─────────────────────
const analyzeViolations = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No video file provided.' });
        }

        const formData = new FormData();
        formData.append('file', fs.createReadStream(req.file.path), {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
        });

        const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

        console.log(`[Violation] Forwarding video ${req.file.originalname} to ML Service for violation detection...`);
        const response = await axios.post(`${mlServiceUrl}/analyze-violations`, formData, {
            headers: formData.getHeaders(),
            timeout: 120000, // 2 min timeout for Gemini processing
        });

        console.log(`[Violation] Analysis complete: ${response.data.violations?.length || 0} violations found`);

        // Clean up temp file
        fs.unlinkSync(req.file.path);

        res.status(200).json({
            message: 'Violation analysis completed',
            data: response.data
        });

    } catch (error) {
        console.error('[Violation] Error:', error.message);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ 
            message: 'Failed to analyze video for violations: ' + (error.response?.data?.detail || error.message) 
        });
    }
};

module.exports = {
    analyzeVideo,
    analyzeViolations
};


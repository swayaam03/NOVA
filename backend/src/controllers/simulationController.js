const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const crypto = require('crypto');
const SimulationRun = require('../models/SimulationRun');

const runSimulation = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No video files provided for simulation.' });
        }

        const lanes = [];
        let totalVehicles = 0;
        let maxCount = -1;
        let maxCongestionLaneId = 1;
        let emergencyDetected = false;
        let emergencyLaneId = null;
        let highestAmbulanceConfidence = 0;
        let emergencyEvents = 0;
        let priorityOverrides = 0;

        const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

        // Check for manual emergency override from frontend
        let manualEmergencyLaneId = null;
        if (req.body.manualEmergencyLaneId) {
            manualEmergencyLaneId = parseInt(req.body.manualEmergencyLaneId, 10);
            if (!isNaN(manualEmergencyLaneId)) {
                emergencyDetected = true;
                emergencyLaneId = manualEmergencyLaneId;
                emergencyEvents++;
                priorityOverrides++;
                console.log(`Manual Emergency Override activated for Lane ${manualEmergencyLaneId}`);
            }
        }

        // Process each uploaded video
        for (const file of req.files) {
            const index = req.files.indexOf(file);
            let laneId = index + 1;
            if (req.body.laneIds) {
                const laneIdsArray = Array.isArray(req.body.laneIds) ? req.body.laneIds : [req.body.laneIds];
                if (laneIdsArray[index]) {
                    laneId = parseInt(laneIdsArray[index], 10);
                }
            }

            console.log(`Simulation: Processing video for Lane ${laneId}...`);

            const formData = new FormData();
            formData.append('file', fs.createReadStream(file.path), {
                filename: file.originalname,
                contentType: file.mimetype,
            });
            formData.append('lane_id', laneId.toString());

            let vehicleCount = 0;
            let laneAmbulanceDetected = false;

            try {
                const response = await axios.post(`${mlServiceUrl}/analyze-video`, formData, {
                    headers: formData.getHeaders(),
                });
                
                const mlLanes = response.data.lanes || [];
                const laneResult = mlLanes.find(l => l.laneId === laneId) || { vehicleCount: 0 };
                vehicleCount = laneResult.vehicleCount;

                // Check ML ambulance detection
                if (response.data.ambulanceDetected && response.data.activeAmbulanceLane === laneId) {
                    laneAmbulanceDetected = true;
                    emergencyEvents++;
                    if (response.data.ambulanceConfidence > highestAmbulanceConfidence) {
                        highestAmbulanceConfidence = response.data.ambulanceConfidence;
                        emergencyDetected = true;
                        emergencyLaneId = laneId;
                    }
                    console.log(`🚑 Ambulance detected in Lane ${laneId} (confidence: ${response.data.ambulanceConfidence})`);
                }

            } catch (mlError) {
                console.error(`ML processing failed for lane ${laneId}:`, mlError.message);
                vehicleCount = Math.floor(Math.random() * 50) + 10;
            }

            // Cleanup temp file
            fs.unlinkSync(file.path);

            totalVehicles += vehicleCount;

            // Density Logic
            let density = 'LOW';
            if (vehicleCount >= 20 && vehicleCount <= 50) density = 'MEDIUM';
            if (vehicleCount > 50) density = 'HIGH';

            if (vehicleCount > maxCount) {
                maxCount = vehicleCount;
                maxCongestionLaneId = laneId;
            }

            lanes.push({
                laneId,
                vehicleCount,
                density,
                signal: 'RED',
                emergency: laneAmbulanceDetected || (manualEmergencyLaneId === laneId)
            });
        }

        // Signal Logic: Emergency overrides congestion
        let updatedLanes;
        if (emergencyDetected && emergencyLaneId) {
            // Emergency priority: ambulance lane gets GREEN, all others RED
            priorityOverrides++;
            updatedLanes = lanes.map(lane => ({
                ...lane,
                signal: lane.laneId === emergencyLaneId ? 'GREEN' : 'RED'
            }));
            console.log(`🚨 Emergency Priority Override: Lane ${emergencyLaneId} → GREEN`);
        } else {
            // Normal congestion logic: highest density gets GREEN
            updatedLanes = lanes.map(lane => ({
                ...lane,
                signal: lane.laneId === maxCongestionLaneId ? 'GREEN' : 'RED'
            }));
        }

        // Save to Simulation History
        const simulationId = `SIM-${crypto.randomUUID().substring(0, 8).toUpperCase()}`;
        await SimulationRun.create({
            simulationId,
            lanes: updatedLanes,
            totalVehicles,
            maxCongestionLane: maxCongestionLaneId,
            emergencyDetected,
            emergencyLane: emergencyLaneId,
            emergencyEvents,
            priorityOverrides
        });
        
        res.status(200).json({
            message: 'Simulation completed successfully',
            data: {
                simulationId,
                lanes: updatedLanes,
                totalVehicles,
                maxCongestionLane: `Lane ${maxCongestionLaneId}`,
                emergencyDetected,
                emergencyLane: emergencyLaneId,
                emergencyEvents,
                priorityOverrides
            }
        });

    } catch (error) {
        console.error('Error running simulation:', error.message);
        if (req.files) {
            req.files.forEach(file => {
                if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            });
        }
        res.status(500).json({ message: 'Simulation failed: ' + error.message });
    }
};

module.exports = {
    runSimulation
};

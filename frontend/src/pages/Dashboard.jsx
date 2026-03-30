import React, { useState, useEffect } from 'react';
import socket from '../services/socket';
import { useAuth } from '../context/AuthContext';
import TopBar from '../components/TopBar';
import CameraCard from '../components/CameraCard';
import TrafficStatsPanel from '../components/TrafficStatsPanel';

import TripIntelligencePanel from '../components/TripIntelligencePanel';
import AmbulanceMap from './AmbulanceMap';

const Dashboard = () => {
    const { role, token } = useAuth();
    const [trafficData, setTrafficData] = useState({
        lanes: [
            { id: 1, count: 0, density: 'LOW', signal: 'green', emergency: false },
            { id: 2, count: 0, density: 'LOW', signal: 'yellow', emergency: false },
            { id: 3, count: 0, density: 'LOW', signal: 'red', emergency: false },
            { id: 4, count: 0, density: 'LOW', signal: 'green', emergency: false },
        ],
        systemStatus: 'OPTIMAL'
    });

    useEffect(() => {
        socket.on('laneUpdate', (data) => {
            console.log('Received traffic update:', data);
            setTrafficData(data);
        });

        return () => {
            socket.off('laneUpdate');
        };
    }, []);

    // Compute aggregated stats
    const totalVehicles = trafficData.lanes.reduce((acc, lane) => acc + lane.count, 0);

    // Find highest congestion lane securely
    const maxCongestionLane = [...trafficData.lanes].sort((a, b) => b.count - a.count)[0];

    // Manual Override Handler
    const handleOverride = (laneId) => {
        if (token) {
            console.log(`Sending manual override for Lane ${laneId}...`);
            socket.emit('manualOverride', { laneId, token });
        }
    };

    const handleUploadVideo = async (laneId, file) => {
        const formData = new FormData();
        formData.append('video', file);
        formData.append('laneId', laneId);
        
        try {
            const res = await fetch('http://localhost:5000/api/lane/upload', {
                method: 'POST',
                body: formData
            });
            if (!res.ok) throw new Error('Upload failed');
            // The socket will automatically broadcast the update, handled by decisionEngine!
        } catch (err) {
            console.error('Error uploading video:', err);
            throw err;
        }
    };

    // Computed dynamically from active simulation or map
    const [ambulanceTelemetry, setAmbulanceTelemetry] = useState({
        distance: "0 km",
        eta: "--",
        signalsCleared: 0,
        totalSignals: 0,
        avgSpeed: "0 km/h",
        status: 'Awaiting Dispatch',
        location: "Hospital",
        trafficDensity: maxCongestionLane?.density || "LOW",
        progress: 0,
        startLocName: "",
        endLocName: ""
    });

    return (
        <>

            {/* Simplified Header */}
            <div className="relative z-[9999]">
                <TopBar />
            </div>

            {/* View changes based on Role */}
            {role === 'ambulance' ? (
                <div className="flex-1 w-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative min-h-[500px]">
                    {/* We use the AmbulanceMap here minus its own layout wrappers */}
                    <AmbulanceMap isEmbedded={true} onTelemetryUpdate={setAmbulanceTelemetry} />
                </div>
            ) : (
                /* 2x2 Independent Lane Grid Layout */
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    {trafficData.lanes.map((lane) => (
                        <CameraCard
                            key={lane.id}
                            lane={lane.id}
                            density={lane.density}
                            vehicles={lane.count}
                            hasAmbulance={lane.emergency}
                            signalState={lane.signal}
                            userRole={role}
                            onOverride={() => handleOverride(lane.id)}
                            onUploadVideo={handleUploadVideo}
                        />
                    ))}
                </div>
            )}

            {/* Analytics & Navigation Footer Group */}
            <div className="flex flex-col gap-4 mt-auto">
                {role === 'ambulance' ? (
                    <TripIntelligencePanel
                        distance={ambulanceTelemetry.distance}
                        eta={ambulanceTelemetry.eta}
                        signalsCleared={ambulanceTelemetry.signalsCleared}
                        totalSignals={ambulanceTelemetry.totalSignals}
                        avgSpeed={ambulanceTelemetry.avgSpeed}
                        status={ambulanceTelemetry.status}
                        location={ambulanceTelemetry.location}
                        trafficDensity={ambulanceTelemetry.trafficDensity}
                        progress={ambulanceTelemetry.progress}
                        startLocName={ambulanceTelemetry.startLocName}
                        endLocName={ambulanceTelemetry.endLocName}
                    />
                ) : (
                    <TrafficStatsPanel
                        totalVehicles={totalVehicles}
                        maxCongestion={`Lane ${maxCongestionLane?.id || '?'}`}
                        systemStatus={trafficData.systemStatus}
                    />
                )}
            </div>

        </>
    );
};

export default Dashboard;

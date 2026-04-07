import React, { useState, useEffect, useRef } from 'react';
import socket from '../services/socket';
import { apiUrl, authHeaders } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TopBar from '../components/TopBar';
import CameraCard from '../components/CameraCard';
import TrafficStatsPanel from '../components/TrafficStatsPanel';

import TripIntelligencePanel from '../components/TripIntelligencePanel';
import AmbulanceMap from './AmbulanceMap';
import LiveMissionPanel from '../components/LiveMissionPanel';
import MissionToast from '../components/MissionToast';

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
    
    const [selectedVideos, setSelectedVideos] = useState({});
    const [simulationStatus, setSimulationStatus] = useState('idle');
    const [simulationStarted, setSimulationStarted] = useState(false);
    const [simulationCount, setSimulationCount] = useState(0);
    const [emergencyActive, setEmergencyActive] = useState(false);
    const [emergencyLane, setEmergencyLane] = useState(null);
    const [emergencyEvents, setEmergencyEvents] = useState(0);
    const [priorityOverrides, setPriorityOverrides] = useState(0);
    const [manualEmergencyLaneId, setManualEmergencyLaneId] = useState(null);
    const simulationLockRef = useRef(false);

    // ─── Ambulance: Incoming Request State ───
    const [incomingRequests, setIncomingRequests] = useState([]);
    const [acceptingId, setAcceptingId] = useState(null);
    const [dispatchRequest, setDispatchRequest] = useState(null);

    // Listen for new requests if ambulance
    useEffect(() => {
        if (role !== 'ambulance') return;

        // Fetch existing pending requests
        const fetchPending = async () => {
            try {
                const res = await fetch(apiUrl('/api/requests/pending'), {
                    headers: authHeaders(token)
                });
                if (res.ok) {
                    const data = await res.json();
                    setIncomingRequests(data);
                }
            } catch (err) {
                console.error('Failed to fetch pending requests:', err);
            }
        };
        fetchPending();

        const handleNewRequest = (request) => {
            setIncomingRequests(prev => [request, ...prev]);
        };

        // Listen for dispatch assignments (from Smart Dispatch Center)
        const handleDispatchAssigned = async (data) => {
            console.log('[Dashboard] Dispatch assigned event received:', data);
            // Remove from incoming requests list
            setIncomingRequests(prev => prev.filter(r => r.requestId !== data.requestId));

            // Fetch the full request data to auto-load route on map
            try {
                const res = await fetch(apiUrl('/api/requests/pending'), {
                    headers: authHeaders(token)
                });
                if (res.ok) {
                    const allRequests = await res.json();
                    // Also check accepted requests
                    const allRes = await fetch(apiUrl('/api/requests'), {
                        headers: authHeaders(token)
                    });
                    if (allRes.ok) {
                        const all = await allRes.json();
                        const assigned = all.find(r => r.requestId === data.requestId);
                        if (assigned) {
                            setDispatchRequest({
                                _id: assigned._id,
                                pickupLocation: assigned.pickupLocation,
                                hospital: assigned.hospital,
                                patientName: assigned.patientName,
                                illness: assigned.illness,
                                requestId: assigned.requestId
                            });
                        }
                    }
                }
            } catch (err) {
                console.error('Failed to fetch dispatch request details:', err);
            }
        };

        // Also listen for request:accepted in case the assignment was done from Dispatch
        const handleRequestAccepted = (request) => {
            console.log('[Dashboard] Request accepted event received:', request);
            // Remove from incoming requests popup
            setIncomingRequests(prev => prev.filter(r => r._id !== request._id));

            // If we don't already have a dispatch loaded, auto-load this one
            if (!dispatchRequest && request.pickupLocation && request.hospital) {
                setDispatchRequest({
                    _id: request._id,
                    pickupLocation: request.pickupLocation,
                    hospital: request.hospital,
                    patientName: request.patientName,
                    illness: request.illness,
                    requestId: request.requestId
                });
            }
        };

        socket.on('request:new', handleNewRequest);
        socket.on('dispatch:assigned', handleDispatchAssigned);
        socket.on('request:accepted', handleRequestAccepted);

        return () => {
            socket.off('request:new', handleNewRequest);
            socket.off('dispatch:assigned', handleDispatchAssigned);
            socket.off('request:accepted', handleRequestAccepted);
        };
    }, [role, token, dispatchRequest]);


    const handleAcceptRequest = async (id) => {
        setAcceptingId(id);
        // Grab request data before removing from list
        const requestData = incomingRequests.find(r => r._id === id);
        try {
            const res = await fetch(apiUrl(`/api/requests/${id}/accept`), {
                method: 'POST',
                headers: authHeaders(token),
                body: JSON.stringify({ ambulanceId: 'AMB-001' })
            });
            if (res.ok) {
                setIncomingRequests(prev => prev.filter(r => r._id !== id));
                // Auto-dispatch: set source (pickup) and destination (hospital)
                if (requestData) {
                    setDispatchRequest({
                        _id: requestData._id,
                        pickupLocation: requestData.pickupLocation,
                        hospital: requestData.hospital,
                        patientName: requestData.patientName,
                        illness: requestData.illness,
                        requestId: requestData.requestId
                    });
                }
            }
        } catch (err) {
            console.error('Error accepting request:', err);
        } finally {
            setAcceptingId(null);
        }
    };

    const handleRejectRequest = async (id) => {
        try {
            await fetch(apiUrl(`/api/requests/${id}/reject`), {
                method: 'POST',
                headers: authHeaders(token)
            });
            setIncomingRequests(prev => prev.filter(r => r._id !== id));
        } catch (err) {
            console.error('Error rejecting request:', err);
        }
    };

    useEffect(() => {
        socket.on('laneUpdate', (data) => {
            // Skip socket updates if simulation has been started
            if (simulationLockRef.current) return;
            console.log('Received traffic update:', data);
            setTrafficData(data);
        });

        return () => {
            socket.off('laneUpdate');
        };
    }, []);

    // Compute aggregated stats
    const totalVehicles = trafficData.lanes.reduce((acc, lane) => acc + lane.count, 0);
    const maxCongestionLane = [...trafficData.lanes].sort((a, b) => b.count - a.count)[0];

    // Manual Override Handler
    const handleOverride = (laneId) => {
        if (token) {
            console.log(`Sending manual override for Lane ${laneId}...`);
            socket.emit('manualOverride', { laneId, token });
        }
    };

    const handleUploadVideo = (laneId, file) => {
        setSelectedVideos(prev => ({ ...prev, [laneId]: file }));
    };

    const handleManualEmergency = (laneId) => {
        setManualEmergencyLaneId(prev => prev === laneId ? null : laneId);
    };

    const handleStartSimulation = async () => {
        const videoKeys = Object.keys(selectedVideos);
        if (videoKeys.length === 0) {
            alert("Please upload at least one video to start the simulation.");
            return;
        }

        setSimulationStatus('processing');
        
        const formData = new FormData();
        videoKeys.forEach(laneId => {
            formData.append('videos', selectedVideos[laneId]);
            formData.append('laneIds', laneId);
        });

        // Attach manual emergency if set
        if (manualEmergencyLaneId) {
            formData.append('manualEmergencyLaneId', manualEmergencyLaneId);
        }

        try {
            const res = await fetch(apiUrl('/api/simulate'), {
                method: 'POST',
                body: formData
            });
            
            if (!res.ok) throw new Error('Simulation failed');
            const result = await res.json();
            
            // Lock socket updates so simulation results persist
            simulationLockRef.current = true;

            // Update traffic data with simulation results
            const isEmergency = result.data.emergencyDetected;
            const emLane = result.data.emergencyLane;

            setTrafficData(prev => ({
                ...prev,
                lanes: prev.lanes.map(lane => {
                    const simLane = result.data.lanes.find(l => l.laneId === lane.id);
                    return simLane ? {
                        ...lane,
                        count: simLane.vehicleCount,
                        density: simLane.density,
                        signal: simLane.signal.toLowerCase(),
                        emergency: simLane.emergency
                    } : lane;
                }),
                systemStatus: isEmergency ? 'EMERGENCY' : 'OPTIMAL'
            }));

            setEmergencyActive(isEmergency);
            setEmergencyLane(emLane);
            setEmergencyEvents(prev => prev + (result.data.emergencyEvents || 0));
            setPriorityOverrides(prev => prev + (result.data.priorityOverrides || 0));
            setSimulationCount(prev => prev + 1);
            setSimulationStatus('completed');
            setSimulationStarted(true);
            
            // Reset button back to 'Start Simulation' or 'Simulation Complete' state after 3s
            setTimeout(() => setSimulationStatus('completed'), 3000);
            
            // Note: We keep simulationLockRef.current = true indefinitely 
            // until the user clicks "Reset Simulation".
            
            // Reset emergency banner after 10 seconds
            if (isEmergency) {
                setTimeout(() => setEmergencyActive(false), 10000);
            }

        } catch (err) {
            console.error('Error running simulation:', err);
            setSimulationStatus('idle');
            setSimulationStarted(false);
            simulationLockRef.current = false;
            alert("Simulation failed. Check console for details.");
        }
    };

    const handleResetSimulation = () => {
        setSimulationStarted(false);
        setSimulationStatus('idle');
        simulationLockRef.current = false;
        setEmergencyActive(false);
        setEmergencyLane(null);
        setEmergencyEvents(0);
        setPriorityOverrides(0);
        setManualEmergencyLaneId(null);
        setSelectedVideos({});
        
        // Reset traffic data back to 0s
        setTrafficData({
            lanes: [
                { id: 1, count: 0, density: 'LOW', signal: 'red', emergency: false },
                { id: 2, count: 0, density: 'LOW', signal: 'red', emergency: false },
                { id: 3, count: 0, density: 'LOW', signal: 'red', emergency: false },
                { id: 4, count: 0, density: 'LOW', signal: 'red', emergency: false },
            ],
            systemStatus: 'OPTIMAL'
        });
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
            <MissionToast />

            {/* ─── Incoming Request Popup (Ambulance Only) ─── */}
            {role === 'ambulance' && incomingRequests.length > 0 && (
                <div className="fixed top-4 right-4 z-[99999] flex flex-col gap-3 max-w-sm w-full">
                    {incomingRequests.slice(0, 3).map((req) => (
                        <div
                            key={req._id}
                            className="bg-white rounded-2xl border border-red-200 shadow-xl p-4 animate-[slideInRight_0.3s_ease-out]"
                        >
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-lg shrink-0">🚨</div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center">
                                        <p className="text-xs font-black text-red-600 uppercase tracking-wider">Ambulance Request</p>
                                        <span className="text-[10px] font-bold text-gray-400">{req.requestId}</span>
                                    </div>
                                    <p className="text-sm font-bold text-gray-900 mt-1 truncate">👤 {req.patientName}</p>
                                    <p className="text-xs font-semibold text-gray-500 mt-0.5">🩺 {req.illness}</p>
                                    <p className="text-xs font-semibold text-blue-600 mt-1">📍 {req.pickupLocation} → 🏥 {req.hospital}</p>
                                </div>
                            </div>
                            <div className="flex gap-2 mt-3">
                                <button
                                    onClick={() => handleAcceptRequest(req._id)}
                                    disabled={acceptingId === req._id}
                                    className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-sm disabled:opacity-60 flex items-center justify-center gap-1.5"
                                >
                                    {acceptingId === req._id ? (
                                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    ) : '✓'} Accept
                                </button>
                                <button
                                    onClick={() => handleRejectRequest(req._id)}
                                    className="flex-1 bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-600 text-xs font-bold py-2.5 rounded-xl transition-all"
                                >
                                    ✕ Decline
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes slideInRight { from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); } }
            `}} />

            {/* Simplified Header */}
            <div className="relative z-[9999]">
                <TopBar />
            </div>

            {/* Green Corridor Banner */}
            {emergencyActive && (
                <div className="mx-2 mb-4 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-red-500 via-red-600 to-orange-500 text-white flex items-center justify-between shadow-lg shadow-red-500/30 animate-pulse-slow">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🚨</span>
                        <div>
                            <span className="font-black text-sm uppercase tracking-widest">Green Corridor Activated</span>
                            <p className="text-xs font-medium opacity-90 mt-0.5">
                                Emergency vehicle detected in Lane {emergencyLane} — Signal priority override active
                            </p>
                        </div>
                    </div>
                    <span className="text-2xl">🚑</span>
                </div>
            )}

            {/* View changes based on Role */}
            {role === 'ambulance' ? (
                <div className="flex-1 w-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative min-h-[500px]">
                    <AmbulanceMap isEmbedded={true} onTelemetryUpdate={setAmbulanceTelemetry} dispatchRequest={dispatchRequest} />
                </div>
            ) : (
                <div className="flex-1 flex flex-col min-h-0 relative">
                    {/* Action Bar */}
                    <div className="flex justify-between items-center mb-5 mt-2 lg:mt-0 px-2">
                        <h2 className="text-xl lg:text-2xl font-black text-gray-800 tracking-tight">Traffic Control Center</h2>
                        
                        <div className="flex items-center gap-3">
                            {simulationStarted && (
                                <button
                                    onClick={handleResetSimulation}
                                    className="px-4 py-2.5 rounded-xl font-bold text-xs lg:text-sm uppercase tracking-widest transition-all bg-gray-100 text-gray-600 hover:bg-gray-200"
                                >
                                    Reset
                                </button>
                            )}
                            
                            <button
                                onClick={handleStartSimulation}
                                disabled={simulationStatus === 'processing'}
                                className={`px-5 py-2.5 rounded-xl font-black text-xs lg:text-sm uppercase tracking-widest transition-all shadow-md flex items-center gap-2 ${
                                    simulationStatus === 'processing' ? 'bg-gray-400 text-white cursor-not-allowed' :
                                    simulationStarted ? 'bg-[#34C759] text-white shadow-[#34C759]/30' :
                                    'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30'
                                }`}
                            >
                                {simulationStatus === 'processing' && (
                                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                )}
                                {simulationStatus === 'idle' && !simulationStarted && (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                                )}
                                {simulationStatus === 'completed' && simulationStarted && (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                                )}
                                {!simulationStarted && simulationStatus === 'idle' ? 'Start Simulation' :
                                 simulationStatus === 'processing' ? 'Analyzing traffic...' : 'Update Simulation'}
                            </button>
                        </div>
                    </div>
                
                    {/* 2x2 Independent Lane Grid Layout */}
                    <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 overflow-y-auto pb-4">
                        {trafficData.lanes.map((lane) => (
                        <CameraCard
                            key={lane.id}
                            lane={lane.id}
                            density={lane.density}
                            vehicles={lane.count}
                            hasAmbulance={lane.emergency}
                            signalState={lane.signal}
                            userRole={role}
                            simulationStatus={simulationStatus}
                            simulationStarted={simulationStarted}
                            isManualEmergency={manualEmergencyLaneId === lane.id}
                            onOverride={() => handleOverride(lane.id)}
                            onUploadVideo={handleUploadVideo}
                            onManualEmergency={() => handleManualEmergency(lane.id)}
                        />
                    ))}
                </div>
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
                    <>
                        <TrafficStatsPanel
                            totalVehicles={simulationStarted ? totalVehicles : '--'}
                            maxCongestion={simulationStarted ? `Lane ${maxCongestionLane?.id || '?'}` : '--'}
                            systemStatus={simulationStarted ? trafficData.systemStatus : 'IDLE'}
                            emergencyEvents={simulationStarted ? emergencyEvents : '--'}
                            priorityOverrides={simulationStarted ? priorityOverrides : '--'}
                        />
                        <LiveMissionPanel />
                    </>
                )}
            </div>

        </>
    );
};

export default Dashboard;

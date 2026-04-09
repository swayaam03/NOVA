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
import { dashboardPageIcons } from '../config/dashboardPage';

const Dashboard = () => {
    const {
        emergency: EmergencyIcon,
        patient: PatientIcon,
        illness: IllnessIcon,
        pickup: PickupIcon,
        hospital: HospitalIcon,
        accept: AcceptIcon,
        decline: DeclineIcon,
        ambulance: AmbulanceIcon,
        processing: ProcessingIcon,
        play: PlayIcon,
        reset: ResetIcon,
        complete: CompleteIcon,
    } = dashboardPageIcons;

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
    const missionJustCompletedRef = useRef(false);

    // Called when AmbulanceMap finishes a dispatched mission
    const handleDispatchComplete = () => {
        setDispatchRequest(null);
        missionJustCompletedRef.current = true;
    };

    // Listen for new requests if ambulance
    const dispatchRequestRef = useRef(dispatchRequest);
    useEffect(() => { dispatchRequestRef.current = dispatchRequest; }, [dispatchRequest]);

    useEffect(() => {
        if (role !== 'ambulance') return;

        // Fetch existing pending requests for the popup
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

        // Poll for active dispatches (ACCEPTED/EN_ROUTE) as a reliable fallback
        const pollActiveDispatch = async () => {
            // Don't auto-load if user just completed a mission or already has a dispatch loaded
            if (missionJustCompletedRef.current || dispatchRequestRef.current) return;
            try {
                const res = await fetch(apiUrl('/api/requests'), {
                    headers: authHeaders(token)
                });
                if (res.ok) {
                    const all = await res.json();
                    const twoMinutesAgo = Date.now() - 2 * 60 * 1000;
                    // Only pick up recent dispatches (updated in last 2 min) to avoid stale data
                    const active = all.find(r =>
                        ['ACCEPTED', 'EN_ROUTE'].includes(r.status) &&
                        r.pickupLocation && r.hospital &&
                        new Date(r.updatedAt).getTime() > twoMinutesAgo
                    );
                    if (active && !dispatchRequestRef.current && !missionJustCompletedRef.current) {
                        console.log('[Dashboard] Polling found active dispatch:', active.requestId);
                        setDispatchRequest({
                            _id: active._id,
                            pickupLocation: active.pickupLocation,
                            hospital: active.hospital,
                            patientName: active.patientName,
                            illness: active.illness,
                            requestId: active.requestId
                        });
                    }
                }
            } catch (err) {
                console.error('Failed to poll active dispatch:', err);
            }
        };

        fetchPending();

        // Poll every 5 seconds for new dispatches (reliable fallback for socket)
        const pollInterval = setInterval(pollActiveDispatch, 5000);

        const handleNewRequest = (request) => {
            setIncomingRequests(prev => [request, ...prev]);
        };

        // Listen for dispatch assignments (from Smart Dispatch Center) — instant via socket
        const handleDispatchAssigned = (data) => {
            console.log('[Dashboard] Dispatch assigned event received:', data);
            // Remove from incoming requests list
            setIncomingRequests(prev => prev.filter(r => r.requestId !== data.requestId));

            // Directly use the enriched data from the socket event to auto-load route
            if (data.pickupLocation && data.hospital) {
                missionJustCompletedRef.current = false; // Reset flag for new dispatch
                setDispatchRequest({
                    _id: data._id,
                    pickupLocation: data.pickupLocation,
                    hospital: data.hospital,
                    patientName: data.patientName,
                    illness: data.illness,
                    requestId: data.requestId
                });
            }
        };

        // Also listen for request:accepted in case the assignment was done from Dispatch
        const handleRequestAccepted = (request) => {
            console.log('[Dashboard] Request accepted event received:', request);
            // Remove from incoming requests popup
            setIncomingRequests(prev => prev.filter(r => r._id !== request._id));

            // If we don't already have a dispatch loaded, auto-load this one
            if (!dispatchRequestRef.current && request.pickupLocation && request.hospital) {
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
            clearInterval(pollInterval);
            socket.off('request:new', handleNewRequest);
            socket.off('dispatch:assigned', handleDispatchAssigned);
            socket.off('request:accepted', handleRequestAccepted);
        };
    }, [role, token]);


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
                <div
                    className="fixed right-4 top-20 z-[99999] flex w-full max-w-sm flex-col gap-3"
                    role="region"
                    aria-label="Incoming ambulance requests"
                >
                    {incomingRequests.slice(0, 3).map((req) => (
                        <div
                            key={req._id}
                            className="rounded-2xl border border-rose-200/90 bg-bg-secondary p-4 shadow-xl motion-safe:animate-[slideInRight_0.3s_ease-out]"
                        >
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-accent-red ring-1 ring-rose-200/60">
                                    <EmergencyIcon className="h-5 w-5" weight="fill" aria-hidden />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-accent-red">Request</p>
                                        <span className="shrink-0 text-[10px] font-medium text-text-muted">{req.requestId}</span>
                                    </div>
                                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm font-semibold text-text-primary">
                                        <PatientIcon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden />
                                        {req.patientName}
                                    </p>
                                    <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                                        <IllnessIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden />
                                        {req.illness}
                                    </p>
                                    <p className="mt-1 flex flex-wrap items-center gap-1 text-xs font-medium text-sky-700">
                                        <PickupIcon className="h-3.5 w-3.5 shrink-0 text-sky-500" aria-hidden />
                                        <span className="truncate">{req.pickupLocation}</span>
                                        <span className="text-slate-300" aria-hidden>
                                            →
                                        </span>
                                        <HospitalIcon className="h-3.5 w-3.5 shrink-0 text-sky-500" aria-hidden />
                                        <span className="truncate">{req.hospital}</span>
                                    </p>
                                </div>
                            </div>
                            <div className="mt-3 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleAcceptRequest(req._id)}
                                    disabled={acceptingId === req._id}
                                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {acceptingId === req._id ? (
                                        <ProcessingIcon className="h-4 w-4 motion-safe:animate-spin" weight="bold" aria-hidden />
                                    ) : (
                                        <AcceptIcon className="h-4 w-4" weight="bold" aria-hidden />
                                    )}
                                    Accept
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleRejectRequest(req._id)}
                                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-bg-elevated py-2.5 text-xs font-semibold text-text-secondary transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                                >
                                    <DeclineIcon className="h-4 w-4" weight="bold" aria-hidden />
                                    Decline
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @keyframes slideInRight { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: translateX(0); } }
                @media (prefers-reduced-motion: reduce) {
                  @keyframes slideInRight { from { opacity: 0; } to { opacity: 1; } }
                }
            `,
                }}
            />

            {/* Simplified Header */}
            <div className="relative z-[9999]">
                <TopBar />
            </div>

            {/* Green Corridor Banner */}
            {emergencyActive && (
                <div
                    role="alert"
                    aria-live="assertive"
                    className="mx-2 mb-4 flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-orange-500 px-5 py-3.5 text-white shadow-lg shadow-rose-600/25 motion-safe:animate-pulse"
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-bg-secondary/15 ring-1 ring-white/25">
                            <EmergencyIcon className="h-6 w-6" weight="fill" aria-hidden />
                        </span>
                        <div className="min-w-0">
                            <span className="text-sm font-semibold uppercase tracking-wider">Green corridor active</span>
                            <p className="mt-0.5 text-xs font-medium leading-snug text-white/90">
                                Emergency in lane {emergencyLane}. Signal priority override is on.
                            </p>
                        </div>
                    </div>
                    <span className="hidden shrink-0 sm:flex h-11 w-11 items-center justify-center rounded-xl bg-bg-secondary/15 ring-1 ring-white/25">
                        <AmbulanceIcon className="h-6 w-6" weight="fill" aria-hidden />
                    </span>
                </div>
            )}

            {/* View changes based on Role */}
            {role === 'ambulance' ? (
                <div className="flex-1 w-full bg-bg-secondary rounded-2xl shadow-sm border border-border-base overflow-hidden relative min-h-[500px]">
                    <AmbulanceMap isEmbedded={true} onTelemetryUpdate={setAmbulanceTelemetry} dispatchRequest={dispatchRequest} onDispatchComplete={handleDispatchComplete} />
                </div>
            ) : (
                <div className="flex-1 flex flex-col min-h-0 relative">
                    {/* Action Bar */}
                    <div className="mb-5 mt-2 flex flex-col gap-4 px-2 sm:flex-row sm:items-center sm:justify-between lg:mt-0">
                        <div>
                            <h2 className="text-xl font-semibold tracking-tight text-text-primary lg:text-2xl">Traffic control center</h2>
                            <p className="mt-0.5 text-sm text-text-secondary">Lanes, uploads, and simulation for live signal logic.</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {simulationStarted && (
                                <button
                                    type="button"
                                    onClick={handleResetSimulation}
                                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-bg-elevated px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-700 transition hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 lg:text-sm"
                                >
                                    <ResetIcon className="h-4 w-4" aria-hidden />
                                    Reset
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={handleStartSimulation}
                                disabled={simulationStatus === 'processing'}
                                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold uppercase tracking-wide shadow-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:text-sm ${
                                    simulationStatus === 'processing'
                                        ? 'cursor-not-allowed bg-slate-400 text-white focus-visible:ring-slate-400'
                                        : simulationStarted
                                          ? 'bg-emerald-600 text-white shadow-emerald-600/25 hover:bg-emerald-700 focus-visible:ring-emerald-500'
                                          : 'bg-sky-600 text-white shadow-sky-600/25 hover:bg-sky-700 focus-visible:ring-sky-500'
                                }`}
                            >
                                {simulationStatus === 'processing' && (
                                    <ProcessingIcon className="h-4 w-4 motion-safe:animate-spin" weight="bold" aria-hidden />
                                )}
                                {simulationStatus === 'idle' && !simulationStarted && (
                                    <PlayIcon className="h-4 w-4" weight="fill" aria-hidden />
                                )}
                                {simulationStatus === 'completed' && simulationStarted && (
                                    <CompleteIcon className="h-4 w-4" weight="bold" aria-hidden />
                                )}
                                {!simulationStarted && simulationStatus === 'idle'
                                    ? 'Start simulation'
                                    : simulationStatus === 'processing'
                                      ? 'Analyzing…'
                                      : 'Update simulation'}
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

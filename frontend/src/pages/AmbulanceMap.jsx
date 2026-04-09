import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
    Ambulance,
    Broadcast,
    Compass,
    Hospital,
    MapPin,
    MapTrifold,
    RocketLaunch,
} from '@phosphor-icons/react';
import TopBar from '../components/TopBar';
import { leafletMarkerHtml } from '../config/ambulanceMapPage';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiUrl, authHeaders } from '../services/api';
import { startMission as apiStartMission, completeMission as apiCompleteMission } from '../services/missionService';
import MissionReport from '../components/MissionReport';
import TripIntelligencePanel from '../components/TripIntelligencePanel';

// Fix Leaflet's default icon issue with bundlers
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: iconUrl,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// ─── Custom Icons ───────────────────────────────────────────────

const hospitalIcon = new L.DivIcon({
    className: 'custom-marker-icon-light',
    html: leafletMarkerHtml.hospital,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
});

const destinationIcon = new L.DivIcon({
    className: 'custom-marker-icon-light',
    html: leafletMarkerHtml.destination,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
});

const ambulanceIcon = new L.DivIcon({
    className: 'custom-marker-icon-light',
    html: leafletMarkerHtml.ambulance,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -26]
});

// ─── Map Helper Components ──────────────────────────────────────

const MapResize = () => {
    const map = useMap();
    useEffect(() => {
        if (!map) return;
        map.invalidateSize();
        const t1 = setTimeout(() => map.invalidateSize(), 100);
        const t2 = setTimeout(() => map.invalidateSize(), 500);

        const container = map.getContainer();
        const observer = new ResizeObserver(() => map.invalidateSize());
        observer.observe(container);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            observer.disconnect();
        };
    }, [map]);
    return null;
};

const FitRouteBounds = ({ route }) => {
    const map = useMap();
    useEffect(() => {
        if (!route || route.length < 2) return;
        const bounds = L.latLngBounds(route);
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15, animate: true, duration: 1.2 });
    }, [route, map]);
    return null;
};

// Add zoom control at bottomright only
const MapControls = () => {
    const map = useMap();
    useEffect(() => {
        if (map.attributionControl) {
            map.attributionControl.setPrefix('');
        }
        const zoomCtrl = L.control.zoom({ position: 'bottomright' });
        zoomCtrl.addTo(map);
        return () => {
            try { map.removeControl(zoomCtrl); } catch(e) {}
        };
    }, [map]);
    return null;
};

// ─── Heatmap Layer ──────────────────────────────────────────────
import 'leaflet.heat';

const HeatmapLayer = ({ points }) => {
    const map = useMap();
    const layerRef = useRef(null);

    useEffect(() => {
        if (!points || points.length === 0) return;
        if (layerRef.current) map.removeLayer(layerRef.current);

        layerRef.current = L.heatLayer(points, {
            radius: 25,
            blur: 15,
            maxZoom: 14,
            max: 1.0,
            gradient: { 0.2: 'lime', 0.5: 'yellow', 0.8: 'red' }
        }).addTo(map);

        return () => {
            if (layerRef.current) map.removeLayer(layerRef.current);
        };
    }, [map, points]);

    return null;
};

// ─── Sample Locations (Mumbai) ──────────────────────────────────
import { LOCATIONS } from '../data/locations';

// ─── Main Component ─────────────────────────────────────────────

const AmbulanceMap = ({ isEmbedded = false, onTelemetryUpdate, dispatchRequest, onDispatchComplete }) => {
    const { token } = useAuth();
    const { theme } = useTheme();
    const [startLoc, setStartLoc] = useState('');
    const [endLoc, setEndLoc] = useState('');
    const [route, setRoute] = useState([]);
    const [isGreenCorridor, setIsGreenCorridor] = useState(false);
    const [ambulancePos, setAmbulancePos] = useState(null);
    const [isSimulating, setIsSimulating] = useState(false);
    const [loadingRoute, setLoadingRoute] = useState(false);
    const [activeMissionId, setActiveMissionId] = useState(null);

    const [normalETA, setNormalETA] = useState(null);
    const [optimizedETA, setOptimizedETA] = useState(null);
    const [showTimeSaved, setShowTimeSaved] = useState(false);

    const [showTrafficHeatmap, setShowTrafficHeatmap] = useState(false);
    const [trafficPoints, setTrafficPoints] = useState([]);

    const [routeGenerated, setRouteGenerated] = useState(false);
    const [tempMissionData, setTempMissionData] = useState(null);
    const [showReport, setShowReport] = useState(false);
    const [completedMissionData, setCompletedMissionData] = useState(null);

    const [activeDispatchRequestId, setActiveDispatchRequestId] = useState(null);

    const simulationRef = useRef(null);
    const trafficIntervalRef = useRef(null);

    // Default telemetry state for standalone page
    const [localTelemetry, setLocalTelemetry] = useState({
        distance: "0 km",
        eta: "--",
        signalsCleared: 0,
        totalSignals: 0,
        avgSpeed: "0 km/h",
        status: 'Awaiting Dispatch',
        location: "Hospital",
        trafficDensity: "LOW",
        progress: 0,
        startLocName: "",
        endLocName: ""
    });

    const updateTelemetry = (updater) => {
        setLocalTelemetry(prev => {
            const next = typeof updater === 'function' ? updater(prev) : updater;
            if (onTelemetryUpdate) setTimeout(() => onTelemetryUpdate(next), 0);
            return next;
        });
    };

    // ─── Traffic Heatmap ─────────────────────────────────

    const generateTrafficData = () => {
        const points = [];
        const baseLat = 19.0760;
        const baseLng = 72.8777;
        for (let i = 0; i < 80; i++) {
            const lat = baseLat + (Math.random() - 0.5) * 0.15;
            const lng = baseLng + (Math.random() - 0.5) * 0.1;
            const intensityRanges = [0.2, 0.4, 0.6, 0.8, 1.0];
            const intensity = intensityRanges[Math.floor(Math.random() * intensityRanges.length)];
            points.push([lat, lng, intensity]);
        }
        setTrafficPoints(points);
    };

    useEffect(() => {
        if (showTrafficHeatmap) {
            generateTrafficData();
            trafficIntervalRef.current = setInterval(generateTrafficData, 5000);
        } else {
            setTrafficPoints([]);
            if (trafficIntervalRef.current) clearInterval(trafficIntervalRef.current);
        }
        return () => {
            if (trafficIntervalRef.current) clearInterval(trafficIntervalRef.current);
        };
    }, [showTrafficHeatmap]);

    // ─── Auto-dispatch from accepted request ─────────────
    useEffect(() => {
        if (!dispatchRequest) return;
        // Find the LOCATION ids for pickup and hospital
        const pickupLoc = LOCATIONS.find(l => l.name === dispatchRequest.pickupLocation || l.id === dispatchRequest.pickupLocation);
        const hospitalLoc = LOCATIONS.find(l => l.name === dispatchRequest.hospital || l.id === dispatchRequest.hospital);

        if (pickupLoc && hospitalLoc && pickupLoc.id !== hospitalLoc.id) {
            setStartLoc(pickupLoc.id);
            setEndLoc(hospitalLoc.id);
            // Store the request's mongo _id for status updates
            if (dispatchRequest._id) {
                setActiveDispatchRequestId(dispatchRequest._id);
            }
            // Trigger route generation after a short delay to let state settle
            setTimeout(() => {
                handleGenerateRouteForDispatch(pickupLoc.id, hospitalLoc.id);
            }, 300);
        }
    }, [dispatchRequest]);

    // ─── Route Generation (OSRM) ────────────────────────

    // Dispatch version: called from auto-dispatch with explicit IDs (avoids stale state)
    const handleGenerateRouteForDispatch = async (srcId, destId) => {
        const start = LOCATIONS.find(l => l.id === srcId)?.coords;
        const end = LOCATIONS.find(l => l.id === destId)?.coords;
        if (!start || !end || srcId === destId) return;

        setLoadingRoute(true);
        try {
            const response = await fetch(
                `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`
            );
            const data = await response.json();

            if (data.routes && data.routes.length > 0) {
                const r = data.routes[0];
                const coordinates = r.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
                const rawDistanceMs = r.distance;
                const rawDurationSecs = r.duration;
                const distanceStr = (rawDistanceMs / 1000).toFixed(1) + " km";
                const durationMins = Math.ceil(rawDurationSecs / 60);
                const currentOptimizedETA = durationMins;
                const currentNormalETA = Math.ceil(durationMins * 1.5);
                const etaStr = durationMins > 60
                    ? Math.floor(durationMins / 60) + " hr " + (durationMins % 60) + " min"
                    : durationMins + " min";
                const mockTotalSignals = Math.floor(rawDistanceMs / 800) + 3;
                const avgSpeedStr = Math.round((rawDistanceMs / 1000) / (rawDurationSecs / 3600)) + " km/h";

                setRoute(coordinates);
                setIsGreenCorridor(false);
                setShowTimeSaved(false);
                setNormalETA(currentNormalETA);
                setOptimizedETA(currentOptimizedETA);
                setAmbulancePos(coordinates[0]);
                setIsSimulating(false);
                setRouteGenerated(true);
                if (simulationRef.current) clearInterval(simulationRef.current);

                const srcName = (LOCATIONS.find(l => l.id === srcId)?.name || "Pickup").replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, '');
                const destName = LOCATIONS.find(l => l.id === destId)?.name || "Hospital";

                updateTelemetry(prev => ({
                    ...prev,
                    distance: distanceStr,
                    eta: etaStr,
                    signalsCleared: 0,
                    totalSignals: mockTotalSignals,
                    avgSpeed: avgSpeedStr,
                    status: 'Dispatch Route Ready',
                    location: srcName,
                    trafficDensity: 'MEDIUM',
                    progress: 0,
                    startLocName: srcName,
                    endLocName: destName
                }));

                setTempMissionData({
                    source: srcName,
                    destination: destName,
                    distance: parseFloat(distanceStr),
                    timeTaken: durationMins,
                    signalsCleared: mockTotalSignals,
                    normalETA: currentNormalETA,
                    optimizedETA: currentOptimizedETA,
                    timeSaved: Math.ceil(durationMins * 0.5),
                    coordinates
                });
            }
        } catch (error) {
            console.error("Error fetching dispatch route:", error);
        } finally {
            setLoadingRoute(false);
        }
    };

    const handleGenerateRoute = async () => {
        if (!startLoc || !endLoc) return;
        if (startLoc === endLoc) {
            alert("Start and destination cannot be the same.");
            return;
        }

        const start = LOCATIONS.find(l => l.id === startLoc).coords;
        const end = LOCATIONS.find(l => l.id === endLoc).coords;

        setLoadingRoute(true);
        try {
            const response = await fetch(
                `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`
            );
            const data = await response.json();

            if (data.routes && data.routes.length > 0) {
                const r = data.routes[0];

                const coordinates = r.geometry.coordinates.map(([lng, lat]) => [lat, lng]);

                const rawDistanceMs = r.distance;
                const rawDurationSecs = r.duration;
                const distanceStr = (rawDistanceMs / 1000).toFixed(1) + " km";
                const durationMins = Math.ceil(rawDurationSecs / 60);

                const currentOptimizedETA = durationMins;
                const currentNormalETA = Math.ceil(durationMins * 1.5);
                const etaStr = durationMins > 60
                    ? Math.floor(durationMins / 60) + " hr " + (durationMins % 60) + " min"
                    : durationMins + " min";
                const mockTotalSignals = Math.floor(rawDistanceMs / 800) + 3;
                const avgSpeedStr = Math.round((rawDistanceMs / 1000) / (rawDurationSecs / 3600)) + " km/h";

                setRoute(coordinates);
                setIsGreenCorridor(false);
                setShowTimeSaved(false);
                setNormalETA(currentNormalETA);
                setOptimizedETA(currentOptimizedETA);
                setAmbulancePos(coordinates[0]);
                setIsSimulating(false);
                setRouteGenerated(true);
                if (simulationRef.current) clearInterval(simulationRef.current);

                updateTelemetry(prev => ({
                    ...prev,
                    distance: distanceStr,
                    eta: etaStr,
                    signalsCleared: 0,
                    totalSignals: mockTotalSignals,
                    avgSpeed: avgSpeedStr,
                    status: 'Preparing Route...',
                    location: (LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital").replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, ''),
                    trafficDensity: 'MEDIUM',
                    progress: 0,
                    startLocName: (LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital").replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, ''),
                    endLocName: LOCATIONS.find(l => l.id === endLoc)?.name || "Destination"
                }));

                setTempMissionData({
                    source: (LOCATIONS.find(l => l.id === startLoc)?.name || 'Hospital').replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, ''),
                    destination: LOCATIONS.find(l => l.id === endLoc)?.name || 'Destination',
                    distance: parseFloat(distanceStr),
                    timeTaken: durationMins,
                    signalsCleared: mockTotalSignals,
                    normalETA: currentNormalETA,
                    optimizedETA: currentOptimizedETA,
                    timeSaved: Math.ceil(durationMins * 0.5),
                    coordinates
                });
            }
        } catch (error) {
            console.error("Error fetching route:", error);
            const straightLine = [start, end];
            setRoute(straightLine);
            setAmbulancePos(start);
            setNormalETA(15);
            setOptimizedETA(10);
            setShowTimeSaved(false);
            setRouteGenerated(true);
            
            updateTelemetry(prev => ({
                ...prev,
                distance: "4.5 km",
                eta: "10 min",
                signalsCleared: 0,
                totalSignals: 8,
                avgSpeed: "40 km/h",
                status: 'Preparing Route...',
                location: (LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital").replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, ''),
                progress: 0,
                startLocName: (LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital").replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, ''),
                endLocName: LOCATIONS.find(l => l.id === endLoc)?.name || "Destination"
            }));

            setTempMissionData({
                source: (LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital").replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, ''),
                destination: LOCATIONS.find(l => l.id === endLoc)?.name || "Destination",
                distance: 4.5,
                timeTaken: 10,
                signalsCleared: 8,
                normalETA: 15,
                optimizedETA: 10,
                timeSaved: 5,
                coordinates: straightLine
            });
        } finally {
            setLoadingRoute(false);
        }
    };

    // ─── Mission Control ─────────────────────────────────

    const handleStartMission = () => {
        if (!tempMissionData) return;
        setRouteGenerated(false);
        setIsGreenCorridor(true);
        setShowTimeSaved(true);

        updateTelemetry(prev => ({ ...prev, status: 'Green Corridor Active', trafficDensity: 'LOW' }));

        // Update request status to EN_ROUTE if this was a dispatched request
        if (activeDispatchRequestId) {
            fetch(apiUrl(`/api/requests/${activeDispatchRequestId}/status`), {
                method: 'POST',
                headers: authHeaders(token),
                body: JSON.stringify({ status: 'EN_ROUTE' })
            }).catch(err => console.error('Failed to update request to EN_ROUTE:', err));
        }

        setTimeout(async () => {
            let missionId = `M-${Date.now()}`;
            try {
                const started = await apiStartMission(token, {
                    source: tempMissionData.source,
                    destination: tempMissionData.destination,
                    distance: tempMissionData.distance,
                    normalETA: tempMissionData.normalETA,
                    optimizedETA: tempMissionData.optimizedETA
                });
                missionId = started.missionId;
                setActiveMissionId(missionId);
            } catch (e) {
                console.error('Failed to start mission in DB', e);
            }

            const dataToPass = { ...tempMissionData, missionId };
            startAmbulanceSimulation(tempMissionData.coordinates, dataToPass);
        }, 500);
    };

    // ─── Ambulance Animation ─────────────────────────────

    const startAmbulanceSimulation = (path, missionData) => {
        setIsSimulating(true);
        let currentIndex = 0;
        const totalPoints = path.length;

        const step = Math.max(1, Math.floor(totalPoints / 200));

        simulationRef.current = setInterval(() => {
            if (currentIndex < totalPoints - 1) {
                currentIndex = Math.min(currentIndex + step, totalPoints - 1);
                setAmbulancePos(path[currentIndex]);

                const progressPct = (currentIndex / (totalPoints - 1)) * 100;
                updateTelemetry(prev => {
                    if (prev.status === 'Arrived') return prev;
                    return {
                        ...prev,
                        progress: progressPct,
                        status: 'En Route',
                        signalsCleared: Math.floor((progressPct / 100) * prev.totalSignals)
                    };
                });
            } else {
                clearInterval(simulationRef.current);
                setIsSimulating(false);
                updateTelemetry(prev => ({ ...prev, status: 'Arrived', progress: 100, signalsCleared: prev.totalSignals }));

                if (missionData?.missionId) {
                    apiCompleteMission(token, {
                        missionId: missionData.missionId,
                        signalsCleared: missionData.signalsCleared || 0,
                        timeSaved: missionData.timeSaved || 0,
                        timeTaken: missionData.timeTaken || 0
                    }).then(data => {
                        setCompletedMissionData(data);
                        setShowReport(true);
                    }).catch(err => console.error('Failed to complete mission in DB:', err));
                } else if (missionData) {
                    setCompletedMissionData({ ...missionData, missionId: 'M-1234' });
                    setShowReport(true);
                }

                // Update request status to COMPLETED if this was a dispatched request
                if (activeDispatchRequestId) {
                    fetch(apiUrl(`/api/requests/${activeDispatchRequestId}/status`), {
                        method: 'POST',
                        headers: authHeaders(token),
                        body: JSON.stringify({ status: 'COMPLETED' })
                    }).then(() => {
                        setActiveDispatchRequestId(null);
                        // Notify parent to clear the dispatch and reset the map
                        if (onDispatchComplete) onDispatchComplete();
                    }).catch(err => console.error('Failed to update request to COMPLETED:', err));
                }
            }
        }, 60);
    };

    useEffect(() => {
        return () => {
            if (simulationRef.current) clearInterval(simulationRef.current);
        };
    }, []);

    // ─── Derived Coords ──────────────────────────────────

    const startCoords = startLoc ? LOCATIONS.find(l => l.id === startLoc).coords : null;
    const endCoords = endLoc ? LOCATIONS.find(l => l.id === endLoc).coords : null;

    // ─── Render ──────────────────────────────────────────

    const mapAndControls = (
        <div className={`flex flex-col lg:flex-row gap-6 w-full ${isEmbedded ? 'h-full' : ''}`}>
            
            {/* ─── Control Panel ─── */}
            <div className={`flex flex-col shrink-0 ${isEmbedded ? 'w-[320px] bg-bg-secondary border-r border-border-base' : 'w-full lg:w-[400px] bg-bg-secondary rounded-3xl p-6 shadow-[0_10px_30px_rgba(15,23,42,0.06)] border border-border-base'}`}>
                
                <div className={`pb-4 border-b border-border-base mb-6 flex justify-between items-center ${isEmbedded ? 'p-4 border-none mb-2' : ''}`}>
                    <h2 className="text-xl font-black text-text-primary flex items-center gap-2.5 tracking-tight">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 ring-1 ring-sky-100 dark:ring-sky-500/20 motion-safe:transition-colors">
                            <Ambulance className="h-6 w-6" weight="duotone" aria-hidden />
                        </span>
                        <span>Emergency Routing</span>
                    </h2>
                    {!isEmbedded && <span className="text-[10px] font-black bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-400 px-2.5 py-1 rounded-full uppercase tracking-widest ring-1 ring-sky-100 dark:ring-sky-500/20">NOVA</span>}
                </div>

                <div className={`flex flex-col gap-6 overflow-y-auto flex-1 ${isEmbedded ? 'px-4 pb-4' : ''}`}>
                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-base bg-bg-elevated/80 p-4 ring-0 transition-shadow focus-within:ring-2 focus-within:ring-sky-500/25">
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="flex items-center gap-2 text-sm font-bold text-text-primary">
                                <MapTrifold className="h-5 w-5 shrink-0 text-sky-600" weight="duotone" aria-hidden />
                                Traffic Heatmap
                            </span>
                            <span className="text-[11px] font-medium text-text-secondary">Real-time congestion analytics</span>
                        </div>
                        <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                            <input
                                type="checkbox"
                                className="peer sr-only"
                                checked={showTrafficHeatmap}
                                onChange={(e) => setShowTrafficHeatmap(e.target.checked)}
                                aria-label="Toggle traffic heatmap"
                            />
                            <span className="relative block h-6 w-11 rounded-full bg-slate-200 dark:bg-slate-700 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-border-base after:bg-bg-secondary after:shadow-sm after:transition-transform after:content-[''] peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-sky-500 peer-focus-visible:ring-offset-2 peer-checked:bg-sky-600 peer-checked:after:translate-x-5" />
                        </label>
                    </div>

                    {/* Routing Fields */}
                    <div className="flex relative">
                        {/* Vertical Timeline Connector */}
                        <div className="flex flex-col items-center mr-3 mt-[3px] relative z-10">
                            <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm outline outline-2 outline-white z-10"></div>
                            <div className="w-[2px] bg-slate-200 dark:bg-slate-700 rounded-full flex-1 my-1"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-red-400 shadow-sm outline outline-2 outline-white z-10" style={{ marginBottom: '56px' }}></div>
                        </div>

                        <div className="flex flex-col gap-4 flex-1 w-full">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                                    Source Location
                                </label>
                                <select
                                    value={startLoc}
                                    onChange={(e) => {
                                        setStartLoc(e.target.value);
                                        setRouteGenerated(false);
                                        setRoute([]);
                                        setAmbulancePos(null);
                                        setShowTimeSaved(false);
                                    }}
                                    className="w-full cursor-pointer appearance-none rounded-xl border border-border-base bg-bg-secondary p-3.5 text-sm font-semibold text-text-primary outline-none transition-all hover:border-slate-400 dark:hover:border-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\\\'http://www.w3.org/2000/svg\\\' width=\\\'16\\\' height=\\\'16\\\' viewBox=\\\'0 0 24 24\\\' fill=\\\'none\\\' stroke=\\\'%2364748b\\\' stroke-width=\\\'2\\\' stroke-linecap=\\\'round\\\' stroke-linejoin=\\\'round\\\'%3E%3Cpolyline points=\\\'6 9 12 15 18 9\\\'%3E%3C/polyline%3E%3C/svg%3E")', backgroundPosition: 'right 14px center', backgroundRepeat: 'no-repeat' }}
                                >
                                    <option value="">Select starting point...</option>
                                    {LOCATIONS.map(loc => {
                                        const cleanName = loc.name.replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, '');
                                        return (
                                            <option key={loc.id} value={loc.id} disabled={loc.id === endLoc}>{cleanName}</option>
                                        );
                                    })}
                                </select>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                                    Destination Location
                                </label>
                                <select
                                    value={endLoc}
                                    onChange={(e) => {
                                        setEndLoc(e.target.value);
                                        setRouteGenerated(false);
                                        setRoute([]);
                                        setAmbulancePos(null);
                                        setShowTimeSaved(false);
                                    }}
                                    className="w-full cursor-pointer appearance-none rounded-xl border border-border-base bg-bg-secondary p-3.5 text-sm font-semibold text-text-primary outline-none transition-all hover:border-slate-400 dark:hover:border-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\\\'http://www.w3.org/2000/svg\\\' width=\\\'16\\\' height=\\\'16\\\' viewBox=\\\'0 0 24 24\\\' fill=\\\'none\\\' stroke=\\\'%2364748b\\\' stroke-width=\\\'2\\\' stroke-linecap=\\\'round\\\' stroke-linejoin=\\\'round\\\'%3E%3Cpolyline points=\\\'6 9 12 15 18 9\\\'%3E%3C/polyline%3E%3C/svg%3E")', backgroundPosition: 'right 14px center', backgroundRepeat: 'no-repeat' }}
                                >
                                    <option value="">Select target destination...</option>
                                    {LOCATIONS.map(loc => (
                                        <option key={loc.id} value={loc.id} disabled={loc.id === startLoc}>{loc.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="relative w-full">
                        {!routeGenerated ? (
                            <button
                                onClick={handleGenerateRoute}
                                disabled={!startLoc || !endLoc || loadingRoute}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-4 text-sm font-bold tracking-wide text-white shadow-[0_4px_14px_rgba(2,132,199,0.25)] transition-all hover:bg-sky-700 hover:shadow-[0_6px_20px_rgba(2,132,199,0.35)] active:scale-[0.98] motion-reduce:transition-none disabled:cursor-not-allowed disabled:border disabled:border-border-base disabled:bg-bg-elevated disabled:text-text-muted disabled:shadow-none animate-[fadeIn_0.3s_ease-out]"
                            >
                                {loadingRoute ? (
                                    <>
                                        <span className="h-4 w-4 shrink-0 rounded-full border-2 border-white/30 border-t-white motion-safe:animate-spin" aria-hidden />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Compass className="h-5 w-5 shrink-0" weight="duotone" aria-hidden />
                                        Generate Route
                                    </>
                                )}
                            </button>
                        ) : (
                            !isSimulating && !isGreenCorridor && (
                                <button 
                                    onClick={handleStartMission} 
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-red px-4 py-4 text-sm font-bold text-white shadow-[0_4px_14px_rgba(225,29,72,0.25)] transition-all hover:bg-rose-700 hover:shadow-[0_6px_20px_rgba(225,29,72,0.35)] active:scale-[0.98] motion-reduce:transition-none animate-[fadeIn_0.3s_ease-out]"
                                >
                                    <RocketLaunch className="h-5 w-5 shrink-0" weight="duotone" aria-hidden />
                                    Start Emergency Mission
                                </button>
                            )
                        )}
                    </div>

                    {/* Status Card */}
                    {route.length > 0 && (
                        <div className="flex flex-col gap-3 rounded-2xl border border-border-base bg-bg-elevated/50 p-4 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
                            <h3 className="border-b border-border-base pb-2 text-xs font-bold uppercase tracking-widest text-text-muted">Mission Status</h3>
                            <div className="flex items-center gap-3">
                                <div className={`w-2.5 h-2.5 rounded-full ${isGreenCorridor ? 'bg-green-500 animate-[pulse_1.5s_ease-in-out_infinite]' : 'bg-yellow-400'}`}></div>
                                <span className="text-sm font-semibold text-text-primary">{isGreenCorridor ? 'Green Corridor Active' : 'Preparing Route...'}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className={`w-2.5 h-2.5 rounded-full ${isSimulating ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
                                <span className="text-sm font-semibold text-text-primary">{isSimulating ? 'Ambulance En Route' : 'Awaiting Dispatch'}</span>
                            </div>
                        </div>
                    )}

                    {/* Time Saved Card */}
                    {showTimeSaved && normalETA && optimizedETA && (
                        <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-5 flex flex-col gap-2 mt-auto animate-[slideUp_0.3s_ease-out]">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-semibold text-text-secondary">Normal ETA</span>
                                <span className="font-bold text-text-muted line-through decoration-slate-500/50">{normalETA} min</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-bold text-text-primary">Green Corridor ETA</span>
                                <span className="text-xl font-black text-green-500">{optimizedETA} min</span>
                            </div>
                            
                            <div className="mt-3 bg-bg-secondary rounded-xl border border-green-500/20 p-3 flex flex-col items-center gap-2">
                                <span className="text-xs font-black text-green-500 tracking-widest flex items-center gap-1.5">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    TIME SAVED: {normalETA - optimizedETA} MIN
                                </span>
                                <div className="w-full bg-bg-elevated/50 rounded-full h-1.5 overflow-hidden">
                                    <div className="bg-green-500 h-1.5 rounded-full transition-all duration-700" style={{ width: `${normalETA ? ((normalETA - optimizedETA) / normalETA) * 100 : 0}%` }}></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ─── Map Area ─── */}
            <div className={`relative flex flex-1 flex-col ${isEmbedded ? '' : 'rounded-3xl border border-border-base bg-bg-secondary p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)]'}`}>
                <div className={`relative w-full overflow-hidden bg-bg-secondary ${isEmbedded ? 'h-full flex-1' : 'h-[600px] rounded-2xl border border-border-base'}`}>
                    <MapContainer
                        center={[19.0760, 72.8777]}
                        zoom={13}
                        scrollWheelZoom={true}
                        zoomControl={false}
                        style={{ height: '100%', width: '100%', zIndex: 1 }}
                    >
                        <MapResize />
                        <MapControls />

                        {/* Light/Dark Mapbox Tiles */}
                        <TileLayer
                            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                            url={theme === 'dark' ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"}
                        />

                        {/* Heatmap */}
                        {showTrafficHeatmap && trafficPoints.length > 0 && (
                            <HeatmapLayer points={trafficPoints} />
                        )}

                        {/* Route Underlay for crisp shadow effect */}
                        {route.length > 0 && (
                            <Polyline
                                positions={route}
                                pathOptions={{
                                    color: isGreenCorridor ? '#16A34A' : '#1D4ED8',
                                    weight: 8,
                                    opacity: 0.15,
                                    lineCap: 'round',
                                    lineJoin: 'round'
                                }}
                            />
                        )}

                        {/* Route Path */}
                        {route.length > 0 && (
                            <Polyline
                                positions={route}
                                pathOptions={{
                                    color: isGreenCorridor ? '#22C55E' : '#3B82F6',
                                    weight: 5,
                                    opacity: 0.9,
                                    lineCap: 'round',
                                    lineJoin: 'round',
                                    dashArray: isGreenCorridor ? null : '10 8'
                                }}
                            />
                        )}

                        {/* Markers */}
                        {startCoords && (
                            <Marker position={startCoords} icon={hospitalIcon} zIndexOffset={500}>
                                <Popup className="custom-popup border-none">
                                    <div className="flex gap-2">
                                        <Hospital className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" weight="duotone" aria-hidden />
                                        <div>
                                            <strong className="text-text-primary">{LOCATIONS.find(l => l.id === startLoc)?.name.replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, '')}</strong>
                                            <p className="text-xs text-text-secondary">Source location</p>
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        )}

                        {endCoords && (
                            <Marker position={endCoords} icon={destinationIcon} zIndexOffset={500}>
                                <Popup className="custom-popup">
                                    <div className="flex gap-2">
                                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" weight="duotone" aria-hidden />
                                        <div>
                                            <strong className="text-text-primary">{LOCATIONS.find(l => l.id === endLoc)?.name}</strong>
                                            <p className="text-xs text-text-secondary">Destination</p>
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        )}

                        {ambulancePos && route.length > 0 && (
                            <Marker position={ambulancePos} icon={ambulanceIcon} zIndexOffset={1000}>
                                <Popup className="custom-popup">
                                    <div className="flex gap-2">
                                        <Ambulance className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" weight="duotone" aria-hidden />
                                        <div>
                                            <strong className="text-text-primary">Emergency vehicle</strong>
                                            <p className="text-xs text-text-secondary">{isSimulating ? 'En route' : 'Standby'}</p>
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        )}

                        <FitRouteBounds route={route} />
                    </MapContainer>

                    {/* Live overlay tag */}
                    <div className="pointer-events-none absolute right-4 top-4 z-[400] flex items-center gap-2 rounded-xl border border-border-base bg-bg-secondary/90 px-3 py-2 text-xs font-bold text-text-primary shadow-sm backdrop-blur-md motion-reduce:backdrop-blur-none">
                        <Broadcast className="h-4 w-4 text-emerald-600 motion-safe:animate-pulse" weight="duotone" aria-hidden />
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                        </span>
                        Live emergency visualization
                    </div>

                    {/* Green corridor banner floating inside map */}
                    {isGreenCorridor && (
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[400] bg-green-50/95 dark:bg-green-950/90 backdrop-blur-md border border-green-200 dark:border-green-800 px-6 py-2.5 rounded-full shadow-[0_4px_14px_rgba(34,197,94,0.15)] flex items-center gap-2 pointer-events-none animate-[slideDown_0.3s_ease-out]">
                            <span className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                            <span className="text-xs font-black text-green-700 dark:text-green-400 uppercase tracking-widest">GREEN CORRIDOR ACTIVE</span>
                        </div>
                    )}
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideDown {
                    from { opacity: 0; transform: translateX(-50%) translateY(-15px); }
                    to { opacity: 1; transform: translateX(-50%) translateY(0); }
                }
                
                /* Override Leaflet UI to match theme */
                .leaflet-container {
                    background: var(--bg-secondary);
                    font-family: inherit;
                }
                .leaflet-control-zoom {
                    border: 1px solid var(--border-base) !important;
                    border-radius: 12px !important;
                    overflow: hidden;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.05) !important;
                }
                .leaflet-control-zoom a {
                    background: var(--bg-secondary) !important;
                    color: var(--text-secondary) !important;
                    border-bottom-color: var(--border-base) !important;
                    width: 34px !important;
                    height: 34px !important;
                    line-height: 34px !important;
                }
                .leaflet-control-zoom a:hover {
                    background: var(--bg-elevated) !important;
                    color: var(--text-primary) !important;
                }
                .custom-marker-icon-light {
                    background: none !important;
                    border: none !important;
                }
                .leaflet-popup-content-wrapper {
                    background: var(--bg-secondary) !important;
                    color: var(--text-primary) !important;
                    border-radius: 12px;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.2) !important;
                    border: 1px solid var(--border-base) !important;
                }
                .leaflet-popup-tip {
                    background: var(--bg-secondary) !important;
                }
            `}} />
        </div>
    );

    if (isEmbedded) {
        return (
            <>
                {mapAndControls}
                {showReport && completedMissionData && (
                    <MissionReport mission={completedMissionData} onClose={() => setShowReport(false)} />
                )}
            </>
        );
    }

    // ─── Standalone Page Implementation ───
    return (
        <div className="min-h-screen bg-bg-primary p-6 font-sans flex flex-col">
            <div className="relative z-[9999]">
                <TopBar />
            </div>

            <div className="max-w-[1400px] mx-auto w-full flex-1 flex flex-col gap-6 mt-6">
                {mapAndControls}
                
                <div className="mt-auto">
                    <TripIntelligencePanel 
                        distance={localTelemetry.distance}
                        eta={localTelemetry.eta}
                        signalsCleared={localTelemetry.signalsCleared}
                        totalSignals={localTelemetry.totalSignals}
                        avgSpeed={localTelemetry.avgSpeed}
                        status={localTelemetry.status}
                        location={localTelemetry.location}
                        trafficDensity={localTelemetry.trafficDensity}
                        progress={localTelemetry.progress}
                        startLocName={localTelemetry.startLocName}
                        endLocName={localTelemetry.endLocName}
                    />
                </div>
            </div>

            {showReport && completedMissionData && (
                <MissionReport
                    mission={completedMissionData}
                    onClose={() => setShowReport(false)}
                />
            )}
        </div>
    );
};

export default AmbulanceMap;

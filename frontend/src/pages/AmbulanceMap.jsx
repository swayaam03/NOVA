import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import TopBar from '../components/TopBar';
import { useAuth } from '../context/AuthContext';
import { startMission as apiStartMission, completeMission as apiCompleteMission } from '../services/missionService';

// Fix Leaflet's default icon issue with bundlers
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Component to ensure Leaflet map redraws on mount and resize
const MapResize = () => {
    const map = useMap();
    useEffect(() => {
        if (!map) return;

        // Immediate + delayed invalidation for initial render
        map.invalidateSize();
        const t1 = setTimeout(() => map.invalidateSize(), 100);
        const t2 = setTimeout(() => map.invalidateSize(), 500);

        // ResizeObserver for dynamic layout changes
        const container = map.getContainer();
        const observer = new ResizeObserver(() => {
            map.invalidateSize();
        });
        observer.observe(container);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            observer.disconnect();
        };
    }, [map]);
    return null;
};

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom Ambulance Icon
const ambulanceIcon = new L.DivIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: white; border-radius: 50%; padding: 4px; box-shadow: 0 0 10px rgba(0,0,0,0.5); font-size: 20px;">🚑</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
});

// Sample Locations (Mumbai)
const LOCATIONS = [
    { id: 'andheri', name: 'Andheri Hospital', coords: [19.1136, 72.8697] },
    { id: 'bandra', name: 'Bandra Clinic', coords: [19.0596, 72.8295] },
    { id: 'dadar', name: 'Dadar General', coords: [19.0176, 72.8438] },
    { id: 'colaba', name: 'Colaba Emergency', coords: [18.9067, 72.8147] },
    { id: 'cst', name: 'CST Medical Hub', coords: [18.9398, 72.8354] }
];

const MapFlyTo = ({ start, end }) => {
    const map = useMap();
    useEffect(() => {
        if (start && end) {
            const bounds = L.latLngBounds([start, end]);
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [start, end, map]);
    return null;
};

// Component to handle the Leaflet Heat Layer
import 'leaflet.heat';

const HeatmapLayer = ({ points }) => {
    const map = useMap();
    const layerRef = useRef(null);

    useEffect(() => {
        if (!points || points.length === 0) return;

        // Clear existing layer if it exists
        if (layerRef.current) {
            map.removeLayer(layerRef.current);
        }

        // Add new heat layer
        // Configure colors: low (green), med (yellow), high (red)
        layerRef.current = L.heatLayer(points, {
            radius: 25,
            blur: 15,
            maxZoom: 14,
            max: 1.0,
            gradient: {
                0.2: 'lime',     // Low traffic
                0.5: 'yellow',   // Medium traffic
                0.8: 'red'       // High congestion
            }
        }).addTo(map);

        return () => {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
            }
        };
    }, [map, points]);

    return null;
};

const AmbulanceMap = ({ isEmbedded = false, onTelemetryUpdate }) => {
    const { token } = useAuth();
    const [startLoc, setStartLoc] = useState('');
    const [endLoc, setEndLoc] = useState('');
    const [route, setRoute] = useState([]);
    const [isGreenCorridor, setIsGreenCorridor] = useState(false);
    const [ambulancePos, setAmbulancePos] = useState(null);
    const [isSimulating, setIsSimulating] = useState(false);
    const [loadingRoute, setLoadingRoute] = useState(false);
    const [activeMissionId, setActiveMissionId] = useState(null);

    // Time Saved Feature States
    const [normalETA, setNormalETA] = useState(null);
    const [optimizedETA, setOptimizedETA] = useState(null);
    const [showTimeSaved, setShowTimeSaved] = useState(false);

    // Heatmap states
    const [showTrafficHeatmap, setShowTrafficHeatmap] = useState(false);
    const [trafficPoints, setTrafficPoints] = useState([]);

    const simulationRef = useRef(null);
    const trafficIntervalRef = useRef(null);

    // Function to generate random traffic data points around Mumbai region
    const generateTrafficData = () => {
        const points = [];
        const baseLat = 19.0760;
        const baseLng = 72.8777;

        // Generate ~80 points focused on Mumbai
        for (let i = 0; i < 80; i++) {
            const lat = baseLat + (Math.random() - 0.5) * 0.15; // +/- spread
            const lng = baseLng + (Math.random() - 0.5) * 0.1;
            // Intensity: 0.2 (low), 0.5 (medium), 1.0 (high/red)
            const intensityRanges = [0.2, 0.4, 0.6, 0.8, 1.0];
            const intensity = intensityRanges[Math.floor(Math.random() * intensityRanges.length)];
            points.push([lat, lng, intensity]);
        }
        setTrafficPoints(points);
    };

    // Initialize traffic generation and update live
    useEffect(() => {
        if (showTrafficHeatmap) {
            generateTrafficData();
            // Live Update Every 5 seconds
            trafficIntervalRef.current = setInterval(() => {
                generateTrafficData();
            }, 5000);
        } else {
            setTrafficPoints([]);
            if (trafficIntervalRef.current) {
                clearInterval(trafficIntervalRef.current);
            }
        }
        return () => {
            if (trafficIntervalRef.current) clearInterval(trafficIntervalRef.current);
        };
    }, [showTrafficHeatmap]);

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
            // Use OSRM for real routing coordinates
            const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`);
            const data = await response.json();

            if (data.routes && data.routes.length > 0) {
                const r = data.routes[0];
                const rawDistanceMs = r.distance; // in meters
                const rawDurationSecs = r.duration; // in seconds
                const distanceStr = (rawDistanceMs / 1000).toFixed(1) + " km";
                const durationMins = Math.ceil(rawDurationSecs / 60);

                // Calculate ETAs for Time Saved feature
                const currentOptimizedETA = durationMins;
                const currentNormalETA = Math.ceil(durationMins * 1.5); // Add 50% for standard traffic

                const etaStr = durationMins > 60 ? Math.floor(durationMins / 60) + " hr " + (durationMins % 60) + " min" : durationMins + " min";
                const mockTotalSignals = Math.floor(rawDistanceMs / 800) + 3; // Simulate signals count based on distance
                const avgSpeedStr = Math.round((rawDistanceMs / 1000) / (rawDurationSecs / 3600)) + " km/h";

                const coordinates = r.geometry.coordinates.map(coord => [coord[1], coord[0]]); // OSRM returns [lng, lat]
                setRoute(coordinates);
                setIsGreenCorridor(false);
                setShowTimeSaved(false); // Reset the card visibility when new route starts

                // Set the states immediately but they won't show until timeout triggers showTimeSaved
                setNormalETA(currentNormalETA);
                setOptimizedETA(currentOptimizedETA);
                setAmbulancePos(coordinates[0]);
                setIsSimulating(false);
                if (simulationRef.current) clearInterval(simulationRef.current);

                if (onTelemetryUpdate) {
                    onTelemetryUpdate(prev => ({
                        ...prev,
                        distance: distanceStr,
                        eta: etaStr,
                        signalsCleared: 0,
                        totalSignals: mockTotalSignals,
                        avgSpeed: avgSpeedStr,
                        status: 'Preparing Route...',
                        location: LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital",
                        trafficDensity: 'MEDIUM',
                        progress: 0,
                        startLocName: LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital",
                        endLocName: LOCATIONS.find(l => l.id === endLoc)?.name || "Destination"
                    }));
                }

                // Simulate green corridor activation after 1.5s
                setTimeout(async () => {
                    setIsGreenCorridor(true);
                    setShowTimeSaved(true);
                    if (onTelemetryUpdate) {
                        onTelemetryUpdate(prev => ({ ...prev, status: 'Green Corridor Active', trafficDensity: 'LOW' }));
                    }

                    // Start mission in DB
                    let missionId = `M-${Date.now()}`;
                    try {
                        const started = await apiStartMission(token, {
                            source: LOCATIONS.find(l => l.id === startLoc)?.name || 'Unknown',
                            destination: LOCATIONS.find(l => l.id === endLoc)?.name || 'Unknown',
                            distance: parseFloat(distanceStr),
                            normalETA: Math.ceil(durationMins * 1.5),
                            optimizedETA: durationMins
                        });
                        missionId = started.missionId;
                        setActiveMissionId(missionId);
                    } catch (e) {
                        console.error('Failed to start mission in DB', e);
                    }

                    const missionData = {
                        missionId,
                        source: LOCATIONS.find(l => l.id === startLoc)?.name || 'Hospital',
                        destination: LOCATIONS.find(l => l.id === endLoc)?.name || 'Destination',
                        distance: parseFloat(distanceStr),
                        timeTaken: durationMins,
                        signalsCleared: mockTotalSignals,
                        normalETA: Math.ceil(durationMins * 1.5),
                        optimizedETA: durationMins,
                        timeSaved: Math.ceil(durationMins * 0.5)
                    };
                    startAmbulanceSimulation(coordinates, missionData);
                }, 1500);
            }
        } catch (error) {
            console.error("Error fetching route:", error);
            // Fallback to straight line if API fails
            const straightLine = [start, end];
            setRoute(straightLine);
            setAmbulancePos(start);
            setNormalETA(15);
            setOptimizedETA(10);
            setShowTimeSaved(false);
            if (onTelemetryUpdate) {
                onTelemetryUpdate(prev => ({
                    ...prev,
                    distance: "4.5 km",
                    eta: "10 min",
                    signalsCleared: 0,
                    totalSignals: 8,
                    avgSpeed: "40 km/h",
                    status: 'Preparing Route...',
                    location: LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital",
                    progress: 0,
                    startLocName: LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital",
                    endLocName: LOCATIONS.find(l => l.id === endLoc)?.name || "Destination"
                }));
            }
            setTimeout(() => {
                setIsGreenCorridor(true);
                setShowTimeSaved(true);
                if (onTelemetryUpdate) {
                    onTelemetryUpdate(prev => ({ ...prev, status: 'Green Corridor Active', trafficDensity: 'LOW' }));
                }
                const missionData = {
                    missionId: Math.floor(1000 + Math.random() * 9000).toString(),
                    source: LOCATIONS.find(l => l.id === startLoc)?.name || "Hospital",
                    destination: LOCATIONS.find(l => l.id === endLoc)?.name || "Destination",
                    distance: 4.5,
                    timeTaken: 10,
                    signalsCleared: 8,
                    normalETA: 15,
                    optimizedETA: 10,
                    timeSaved: 5,
                    status: 'Completed'
                };
                startAmbulanceSimulation(straightLine, missionData);
            }, 1500);
        } finally {
            setLoadingRoute(false);
        }
    };

    const startAmbulanceSimulation = (path, missionData) => {
        setIsSimulating(true);
        let currentIndex = 0;
        const totalPoints = path.length;

        simulationRef.current = setInterval(() => {
            if (currentIndex < totalPoints - 1) {
                currentIndex++;
                setAmbulancePos(path[currentIndex]);

                if (onTelemetryUpdate) {
                    const progressPct = (currentIndex / totalPoints) * 100;
                    onTelemetryUpdate(prev => {
                        // Prevent status from toggling if already 'Arrived'
                        if (prev.status === 'Arrived') return prev;
                        return {
                            ...prev,
                            progress: progressPct,
                            status: 'En Route',
                            signalsCleared: Math.floor((progressPct / 100) * prev.totalSignals)
                        }
                    });
                }
            } else {
                clearInterval(simulationRef.current);
                setIsSimulating(false);
                if (onTelemetryUpdate) {
                    onTelemetryUpdate(prev => ({ ...prev, status: 'Arrived', progress: 100, signalsCleared: prev.totalSignals }));
                }

                // Complete mission in DB
                if (missionData && missionData.missionId) {
                    apiCompleteMission(token, {
                        missionId: missionData.missionId,
                        signalsCleared: missionData.signalsCleared || 0,
                        timeSaved: missionData.timeSaved || 0,
                        timeTaken: missionData.timeTaken || 0
                    }).catch(err => console.error('Failed to complete mission in DB:', err));
                }
            }
        }, 100); // adjust speed by changing interval based on path length
    };

    useEffect(() => {
        return () => {
            if (simulationRef.current) clearInterval(simulationRef.current);
        };
    }, []);

    const startCoords = startLoc ? LOCATIONS.find(l => l.id === startLoc).coords : null;
    const endCoords = endLoc ? LOCATIONS.find(l => l.id === endLoc).coords : null;

    const mapContent = (
        <div className={`flex-1 flex flex-col lg:flex-row gap-6 ${isEmbedded ? 'w-full h-full' : ''}`}>
            {/* Control Panel Sidebar */}
            <div className={`w-full lg:w-96 bg-white shadow-sm border border-gray-200 flex flex-col ${isEmbedded ? 'rounded-none border-0 border-r z-10' : 'rounded-2xl'}`}>
                <div className="p-6 border-b border-gray-100 bg-white z-10 relative">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <span className="text-2xl"></span> Emergency Routing
                    </h2>
                </div>

                <div className="p-6 flex flex-col gap-5 flex-1 bg-white relative z-0 overflow-y-auto">
                    {/* Traffic AI Toggle */}
                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex items-center justify-between mb-2">
                        <div className="flex flex-col gap-1">
                            <span className="text-sm font-bold text-gray-800 flex items-center gap-2">
                                <span className="text-lg">🗺️</span> Live Traffic Heatmap
                            </span>
                            <span className="text-xs font-semibold text-gray-500">Real-time congestion analytics</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={showTrafficHeatmap}
                                onChange={(e) => setShowTrafficHeatmap(e.target.checked)}
                            />
                            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Source Location</label>
                        <select
                            value={startLoc}
                            onChange={(e) => setStartLoc(e.target.value)}
                            className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50"
                        >
                            <option value="">Select starting point...</option>
                            {LOCATIONS.map(loc => (
                                <option key={loc.id} value={loc.id} disabled={loc.id === endLoc}>{loc.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Destination Location</label>
                        <select
                            value={endLoc}
                            onChange={(e) => setEndLoc(e.target.value)}
                            className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50"
                        >
                            <option value="">Select target destination...</option>
                            {LOCATIONS.map(loc => (
                                <option key={loc.id} value={loc.id} disabled={loc.id === startLoc}>{loc.name}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={handleGenerateRoute}
                        disabled={!startLoc || !endLoc || loadingRoute}
                        className={`mt-4 w-full py-3.5 px-4 rounded-xl font-bold text-white transition-all shadow-md active:scale-95 ${(!startLoc || !endLoc || loadingRoute) ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'}`}
                    >
                        {loadingRoute ? 'Calculating Route...' : 'Generate Route'}
                    </button>

                    {/* Status Card */}
                    {route.length > 0 && (
                        <div className="mt-6 p-4 rounded-xl bg-gray-50 border border-gray-100 flex flex-col gap-3">
                            <h3 className="font-semibold text-gray-800 border-b border-gray-200 pb-2">Mission Status</h3>
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${isGreenCorridor ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></div>
                                <span className="text-sm text-gray-600 font-medium">
                                    {isGreenCorridor ? 'Green Corridor Active' : 'Preparing Route...'}
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${isSimulating ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
                                <span className="text-sm text-gray-600 font-medium">
                                    {isSimulating ? 'Ambulance En Route' : 'Awaiting Dispatch'}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Time Saved Comparison Card (Animated) */}
                    {showTimeSaved && normalETA && optimizedETA && (
                        <div className="mt-2 p-5 rounded-xl bg-white border border-green-100 shadow-md flex flex-col transition-all duration-700 ease-out transform translate-y-0 opacity-100 animate-fade-in-up">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-semibold text-gray-500">Normal ETA:</span>
                                <span className="text-sm font-bold text-gray-400 line-through decoration-gray-300">{normalETA} min</span>
                            </div>
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-sm font-semibold text-gray-800">Green Corridor ETA:</span>
                                <span className="text-lg font-black text-green-600">{optimizedETA} min</span>
                            </div>
                            <div className="w-full bg-green-50 border border-green-200 rounded-lg py-3 flex flex-col items-center gap-2">
                                <div className="flex items-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                    </svg>
                                    <span className="font-bold text-green-700 tracking-wide">
                                        TIME SAVED: {normalETA - optimizedETA} MINUTES
                                    </span>
                                </div>
                                {/* Progress bar */}
                                <div className="w-full px-4">
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div
                                            className="bg-green-500 h-2.5 rounded-full transition-all duration-700"
                                            style={{ width: `${normalETA ? ((normalETA - optimizedETA) / normalETA) * 100 : 0}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Map Area */}
            <div className="flex-1 relative rounded-2xl overflow-hidden shadow-sm border border-gray-200" style={{ minHeight: '500px' }}>
                <MapContainer
                    center={[19.0760, 72.8777]}
                    zoom={13}
                    scrollWheelZoom={true}
                    className="map-container"
                    style={{ height: '100%', width: '100%', zIndex: 1 }}
                >
                    <MapResize />
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    />

                    {/* Traffic Heatmap Layer */}
                    {showTrafficHeatmap && trafficPoints.length > 0 && (
                        <HeatmapLayer points={trafficPoints} />
                    )}

                    {/* City Markers */}
                    {LOCATIONS.map(loc => (
                        <Marker key={loc.id} position={loc.coords}>
                            <Popup>
                                <span className="font-semibold">{loc.name}</span>
                            </Popup>
                        </Marker>
                    ))}

                    {/* Route Path */}
                    {route.length > 0 && (
                        <Polyline
                            positions={route}
                            pathOptions={{
                                color: isGreenCorridor ? '#10B981' : '#111827',
                                weight: 6,
                                opacity: isGreenCorridor ? 0.9 : 0.7,
                                className: isGreenCorridor ? 'glowing-path transition-colors duration-500' : 'transition-colors duration-500'
                            }}
                        />
                    )}

                    {/* Route Path Glow Underlay */}
                    {route.length > 0 && isGreenCorridor && (
                        <Polyline
                            positions={route}
                            pathOptions={{
                                color: '#34D399',
                                weight: 12,
                                opacity: 0.4,
                                className: 'animate-pulse'
                            }}
                        />
                    )}

                    {/* Moving Ambulance */}
                    {ambulancePos && route.length > 0 && (
                        <Marker position={ambulancePos} icon={ambulanceIcon} zIndexOffset={1000}>
                            <Popup>Emergency Vehicle Intercept</Popup>
                        </Marker>
                    )}

                    {/* Auto-focus Map */}
                    <MapFlyTo start={startCoords} end={endCoords} />
                </MapContainer>

                {/* Overlay Label */}
                <div className="absolute top-4 right-4 z-[999] bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-md border border-gray-100 text-sm font-semibold text-gray-700 pointer-events-none flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                    Live Emergency Route Visualization
                </div>
            </div>

            {/* Global Styles for Glow & Animations */}
            <style dangerouslySetInnerHTML={{
                __html: `
                    .glowing-path {
                        filter: drop-shadow(0 0 4px #10B981);
                    }
                    .leaflet-container {
                        font-family: inherit;
                    }
                    .map-container {
                        height: 100% !important;
                        width: 100% !important;
                    }
                    @keyframes fadeInUp {
                        from {
                            opacity: 0;
                            transform: translateY(15px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }
                    .animate-fade-in-up {
                        animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                    }
                `
            }} />
        </div>
    );

    if (isEmbedded) {
        return mapContent;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 font-sans">
            <div className="max-w-[1400px] mx-auto min-h-[calc(100vh-48px)] flex flex-col gap-6">

                {/* Header */}
                <div className="relative z-[9999]">
                    <TopBar />
                </div>

                {mapContent}
            </div>
        </div>
    );
};

export default AmbulanceMap;

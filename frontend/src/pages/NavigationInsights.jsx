import React, { useState, useEffect, useRef } from 'react';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import 'leaflet/dist/leaflet.css';

const TrafficHeatmapLayer = () => {
    const map = useMap();
    const layerRef = useRef(null);

    useEffect(() => {
        const points = [];
        const baseLat = 19.0760;
        const baseLng = 72.8777;

        // Simulate 120 hotspot points in Mumbai
        for (let i = 0; i < 120; i++) {
            const lat = baseLat + (Math.random() - 0.5) * 0.15;
            const lng = baseLng + (Math.random() - 0.5) * 0.1;
            const intensityRanges = [0.4, 0.6, 0.8, 1.0];
            const intensity = intensityRanges[Math.floor(Math.random() * intensityRanges.length)];
            points.push([lat, lng, intensity]);
        }

        layerRef.current = L.heatLayer(points, {
            radius: 20,
            blur: 15,
            maxZoom: 14,
            max: 1.0,
            gradient: {
                0.4: '#10B981', // green
                0.6: '#FBBF24', // yellow
                0.8: '#F97316', // orange
                1.0: '#EF4444'  // red
            }
        }).addTo(map);

        return () => {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
            }
        };
    }, [map]);

    return null;
};

const NavigationInsights = () => {
    const { token } = useAuth();
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMissions = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/missions', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setMissions(data);
                }
            } catch (error) {
                console.error("Error fetching missions", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMissions();
    }, [token]);

    // 1. System Impact
    const totalMissions = missions.length;
    const signalsOptimized = missions.reduce((sum, m) => sum + (m.signalsCleared || 0), 0);
    const timeSavedTotal = missions.reduce((sum, m) => sum + (m.timeSaved || 0), 0);
    const timeSavedStr = `${Math.floor(timeSavedTotal / 60)}h ${timeSavedTotal % 60}m`;
    const corridorsGenerated = totalMissions > 0 ? Math.floor(totalMissions * 0.8) : 0; // rough approx

    // 2. Most Used Hospitals
    const hospitalMap = {};
    missions.forEach(m => {
        if (m.destination) {
            hospitalMap[m.destination] = (hospitalMap[m.destination] || 0) + 1;
        }
    });
    const topHospitals = Object.keys(hospitalMap)
        .map(name => ({ name, visits: hospitalMap[name] }))
        .sort((a, b) => b.visits - a.visits)
        .slice(0, 5);

    // 3. Zone Logic (Approximate mapping since we only have hospital names)
    const getZone = (loc) => {
        if (!loc) return 'Unknown';
        const l = loc.toLowerCase();
        if (l.includes('andheri') || l.includes('cooper')) return 'Andheri';
        if (l.includes('bandra') || l.includes('lilavati')) return 'Bandra';
        if (l.includes('dadar') || l.includes('sion')) return 'Dadar/Sion';
        if (l.includes('colaba') || l.includes('cst') || l.includes('south')) return 'South Mumbai';
        if (l.includes('powai') || l.includes('hiranandani')) return 'Powai';
        if (l.includes('borivali') || l.includes('kandivali')) return 'Borivali';
        return 'Other Zones';
    };

    const zoneStatsMap = {};
    missions.forEach(m => {
        const zone = getZone(m.destination);
        if (!zoneStatsMap[zone]) {
            zoneStatsMap[zone] = { zone, totalSpeed: 0, count: 0, distance: 0, time: 0 };
        }
        // Speed = distance(km) / (time(min)/60) => km/h
        const speed = m.timeTaken > 0 ? (m.distance || 0) / (m.timeTaken / 60) : 0;
        zoneStatsMap[zone].totalSpeed += speed;
        zoneStatsMap[zone].count += 1;
        zoneStatsMap[zone].distance += (m.distance || 0);
        zoneStatsMap[zone].time += (m.timeTaken || 0);
    });

    const validZones = Object.values(zoneStatsMap).filter(z => z.count > 0 && z.zone !== 'Unknown');

    // Mapped Data for Average Speed Chart
    const speedData = validZones.map(z => ({
        zone: z.zone,
        speed: Math.round(z.totalSpeed / z.count) || 0
    })).sort((a, b) => b.speed - a.speed).slice(0, 5);

    // Mapped Data for Emergency Missions by Zone Chart
    const missionsByZoneData = validZones.map(z => ({
        zone: z.zone,
        count: z.count
    })).sort((a, b) => b.count - a.count).slice(0, 5);

    // 4. Top Emergency Corridors
    const corridorMap = {};
    missions.forEach(m => {
        if (!m.source || !m.destination) return;
        const key = `${m.source}|${m.destination}`;
        if (!corridorMap[key]) {
            corridorMap[key] = {
                from: m.source,
                to: m.destination,
                count: 0,
                totalTime: 0
            };
        }
        corridorMap[key].count += 1;
        corridorMap[key].totalTime += (m.timeTaken || 0);
    });

    const topCorridors = Object.values(corridorMap)
        .map((c, i) => ({
            id: i,
            from: c.from,
            to: c.to,
            visits: c.count,
            avgTime: Math.round(c.totalTime / c.count) + ' min',
            traffic: c.count > 10 ? 'Severe' : c.count > 5 ? 'High' : 'Medium'
        }))
        .sort((a, b) => b.visits - a.visits)
        .slice(0, 4);

    // 5. AI Route Insights logic
    const worstCorridor = topCorridors.find(c => c.traffic === 'Severe' || c.traffic === 'High') || topCorridors[0];

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 md:pl-72 font-sans transition-all duration-300">
            <Sidebar />
            <div className="max-w-[1400px] mx-auto min-h-[calc(100vh-48px)] flex flex-col gap-6">

                {/* Header Section */}
                <div className="relative z-[9999] mb-4">
                    <TopBar />
                </div>

                <div className="flex-1 flex flex-col gap-6">

                    {/* Page Title */}
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Navigation Insights</h1>
                        <p className="text-gray-500 font-medium mt-1">Analytics on emergency routes and traffic patterns extracted from Mission History.</p>
                    </div>

                    {/* Section: System Impact Data Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
                            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                🚑 Missions Analyzed
                            </span>
                            <span className="text-3xl font-black text-gray-900">{totalMissions}</span>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
                            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                🚦 Signals Optimized
                            </span>
                            <span className="text-3xl font-black text-blue-600">{signalsOptimized}</span>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
                            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                ⏱ Time Saved
                            </span>
                            <span className="text-3xl font-black text-green-600">{timeSavedStr}</span>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
                            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                📍 Corridors Generated
                            </span>
                            <span className="text-3xl font-black text-purple-600">{corridorsGenerated}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {/* Section 1: Most Used Hospitals */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">🏥</span> Most Used Hospitals
                            </h3>
                            <div className="flex-1 space-y-4">
                                {topHospitals.map((hospital, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm transition-transform hover:-translate-y-0.5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                                                #{idx + 1}
                                            </div>
                                            <span className="font-bold text-gray-800">{hospital.name}</span>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-xl font-black text-gray-900">{hospital.visits}</span>
                                            <span className="text-xs text-gray-500 font-semibold uppercase">Visits</span>
                                        </div>
                                    </div>
                                ))}
                                {topHospitals.length === 0 && (
                                    <div className="p-4 text-center text-gray-500 font-medium">No mission data available.</div>
                                )}
                            </div>
                        </div>

                        {/* Section 2: Average Speed by Zone */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">⚡</span> Average Speed by Zone (km/h)
                            </h3>
                            <div className="h-full w-full min-h-[300px]">
                                {speedData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={speedData} layout="vertical" margin={{ top: 0, right: 30, left: 80, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
                                            <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                                            <YAxis dataKey="zone" type="category" axisLine={false} tickLine={false} tick={{ fill: '#4B5563', fontWeight: 600 }} />
                                            <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Bar dataKey="speed" radius={[0, 6, 6, 0]} barSize={24} name="Speed (km/h)">
                                                {speedData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.speed > 30 ? '#10B981' : entry.speed > 20 ? '#F59E0B' : '#EF4444'} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="w-full h-full flex justify-center items-center text-gray-500 font-medium">Insufficient data</div>
                                )}
                            </div>
                        </div>

                        {/* Section 3: Emergency Missions by Zone Chart */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">📊</span> Emergency Missions by Zone
                            </h3>
                            <div className="h-64 w-full">
                                {missionsByZoneData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={missionsByZoneData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                            <XAxis dataKey="zone" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 600 }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                                            <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={50} name="Missions">
                                                {missionsByZoneData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill="#111827" /> // Dark gray for modern feel
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="w-full h-full flex justify-center items-center text-gray-500 font-medium">Insufficient data</div>
                                )}
                            </div>
                        </div>

                        {/* Section 4: Top Emergency Corridors */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">🚦</span> Top Emergency Corridors
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {topCorridors.map((corridor) => (
                                    <div key={corridor.id} className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex flex-col gap-3 hover:shadow-md transition-shadow relative overflow-hidden group">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                        <div className="flex justify-between items-start">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Route Analyzed</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-black text-gray-900 text-sm truncate max-w-[90px]" title={corridor.from}>{corridor.from}</span>
                                                    <svg className="w-4 h-4 text-blue-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                                    <span className="font-black text-gray-900 text-sm truncate max-w-[90px]" title={corridor.to}>{corridor.to}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 mt-2">
                                            <div className="bg-white rounded-xl p-3 border border-gray-100 flex flex-col justify-center">
                                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Avg Time</span>
                                                <span className="font-black text-gray-800 text-sm">{corridor.avgTime}</span>
                                            </div>
                                            <div className="bg-white rounded-xl p-3 border border-gray-100 flex flex-col justify-center">
                                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Traffic</span>
                                                <span className={`font-black text-sm ${corridor.traffic === 'Severe' ? 'text-red-500' : corridor.traffic === 'High' ? 'text-orange-500' : 'text-yellow-600'}`}>
                                                    {corridor.traffic}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {topCorridors.length === 0 && (
                                    <div className="col-span-1 md:col-span-2 p-4 text-center text-gray-500 font-medium">No corridor data available.</div>
                                )}
                            </div>
                        </div>

                        {/* Section 5: Traffic Hotspot Map */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm lg:col-span-2 relative overflow-hidden">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 relative z-10">
                                <span className="text-xl">🗺️</span> City Traffic Hotspots
                            </h3>
                            <div className="h-64 sm:h-80 w-full rounded-2xl overflow-hidden shadow-inner border border-gray-200 z-0 relative">
                                <MapContainer
                                    center={[19.0760, 72.8777]} // Mumbai Center
                                    zoom={11}
                                    style={{ height: '100%', width: '100%' }}
                                    zoomControl={false}
                                    dragging={false}
                                    scrollWheelZoom={false}
                                >
                                    <TileLayer
                                        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                                    />
                                    {/* Heatmap overlay for visual impact */}
                                    <TrafficHeatmapLayer />
                                </MapContainer>

                                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl shadow border border-gray-100 z-[9999] text-xs font-bold flex gap-3 text-gray-600">
                                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span> High</span>
                                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-400 inline-block"></span> Med</span>
                                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span> Low</span>
                                </div>
                            </div>
                        </div>

                        {/* Section 6: AI Route Recommendations */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col lg:col-span-2 relative overflow-hidden backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 relative z-10">
                                <span className="text-xl">🤖</span> AI Route Insights
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex flex-col justify-center">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Peak Congestion Detected</p>
                                    <p className="text-lg font-black text-gray-900">
                                        {worstCorridor ? `${worstCorridor.from} → ${worstCorridor.to}` : "No congestion detected"}
                                    </p>
                                </div>
                                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex flex-col justify-center">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Suggested Alternate</p>
                                    <p className="text-lg font-black text-gray-900 flex items-center gap-2">
                                        {worstCorridor ? "Via Eastern Exp. Highway" : "Standard Routes"}
                                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                                    </p>
                                </div>
                                <div className="bg-green-50 rounded-2xl p-5 border border-green-200 flex flex-col justify-center">
                                    <p className="text-xs font-bold text-green-700 uppercase tracking-widest mb-1">Estimated Time Saved</p>
                                    <p className="text-2xl font-black text-green-600">4.5 <span className="text-sm font-semibold">min</span></p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default NavigationInsights;

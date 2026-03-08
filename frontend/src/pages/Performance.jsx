import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const Performance = () => {
    const { token, role } = useAuth();
    const navigate = useNavigate();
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
                console.error("Error fetching missions for Performance page", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMissions();
        const intervalId = setInterval(fetchMissions, 10000); // refresh every 10s
        return () => clearInterval(intervalId);
    }, [token, role, navigate]);

    // Derived Statistics
    const totalMissions = missions.length;
    const totalTimeSavedMins = missions.reduce((sum, m) => sum + (m.timeSaved || 0), 0);
    const totalTimeSavedStr = `${Math.floor(totalTimeSavedMins / 60)}h ${totalTimeSavedMins % 60}m`;
    const avgResponseTime = totalMissions > 0
        ? (missions.reduce((sum, m) => sum + (m.timeTaken || 0), 0) / totalMissions).toFixed(1)
        : 0;
    const signalsCleared = missions.reduce((sum, m) => sum + (m.signalsCleared || 0), 0);

    // Chart 1: Missions per Day
    const missionsByDayMap = {};
    missions.forEach(m => {
        if (!m.date) return;
        const d = new Date(m.date);
        const dateStr = `${d.getDate()}/${d.getMonth() + 1}`; // e.g., "5/3"
        missionsByDayMap[dateStr] = (missionsByDayMap[dateStr] || 0) + 1;
    });

    // Sort array by date representation roughly
    const missionsPerDayData = Object.keys(missionsByDayMap).map(k => ({
        date: k,
        count: missionsByDayMap[k]
    }));

    // Chart 2: Average ETA Reduction (bar chart showing difference between normal and optimized)
    const etaDataRaw = missions.filter(m => m.normalETA && m.optimizedETA).slice(-10); // Last 10 missions
    const etaReductionData = etaDataRaw.map((m, i) => ({
        name: `Mission ${i + 1}`,
        normal: m.normalETA,
        optimized: m.optimizedETA,
        saved: m.timeSaved || (m.normalETA - m.optimizedETA)
    }));

    // Chart 3: Traffic Severity Encountered
    let low = 0, med = 0, high = 0;
    missions.forEach(m => {
        // Mock severity based on signals cleared per minute ratio
        const ratio = m.timeTaken > 0 ? (m.signalsCleared || 0) / m.timeTaken : 0;
        if (ratio > 0.8) high++;
        else if (ratio > 0.4) med++;
        else low++;
    });
    const severityData = [
        { name: 'Low Congestion', value: low },
        { name: 'Medium Congestion', value: med },
        { name: 'High Congestion', value: high }
    ];
    const SEVERITY_COLORS = ['#10B981', '#FBBF24', '#EF4444']; // Green, Yellow, Red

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
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">System Performance</h1>
                        <p className="text-gray-500 font-medium mt-1">Real impact analysis of the Green Corridor system.</p>
                    </div>

                    {/* Section: 4 Impact Stat Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard
                            title="Total Missions Completed"
                            value={totalMissions}
                            icon="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            textColor="text-gray-900"
                        />
                        <StatCard
                            title="Total Time Saved"
                            value={totalTimeSavedStr}
                            icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            textColor="text-green-600"
                        />
                        <StatCard
                            title="Average Response Time"
                            value={`${avgResponseTime} min`}
                            icon="M13 10V3L4 14h7v7l9-11h-7z"
                            textColor="text-blue-600"
                        />
                        <StatCard
                            title="Signals Cleared"
                            value={signalsCleared}
                            icon="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            textColor="text-purple-600"
                        />
                    </div>

                    {/* Section: Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {/* 1. Missions Per Day Chart */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">📅</span> Missions Per Day
                            </h3>
                            <div className="h-64 w-full">
                                {missionsPerDayData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={missionsPerDayData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontWeight: 600 }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                                            <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Line type="monotone" dataKey="count" stroke="#10B981" strokeWidth={4} activeDot={{ r: 8 }} dot={{ r: 4, strokeWidth: 2 }} name="Missions" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="w-full h-full flex justify-center items-center text-gray-500 font-medium">Insufficient data</div>
                                )}
                            </div>
                        </div>

                        {/* 2. Traffic Severity Encountered */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">🚦</span> Traffic Severity Encountered
                            </h3>
                            <div className="h-64 w-full">
                                {totalMissions > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={severityData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={90}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {severityData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[index % SEVERITY_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '13px', fontWeight: 'bold' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="w-full h-full flex justify-center items-center text-gray-500 font-medium">Insufficient data</div>
                                )}
                            </div>
                        </div>

                        {/* 3. Average ETA Reduction (Full Width) */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm lg:col-span-2">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">⏱</span> Average ETA Reduction <span className="text-sm font-medium text-gray-400 ml-2">(Last 10 Missions)</span>
                            </h3>
                            <div className="h-72 w-full">
                                {etaReductionData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={etaReductionData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 600 }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                                            <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: '20px', fontWeight: 'bold' }} />
                                            <Bar dataKey="normal" name="Pre-NOVA ETA (min)" fill="#9CA3AF" radius={[4, 4, 0, 0]} barSize={20} />
                                            <Bar dataKey="optimized" name="Optimized ETA (min)" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={20} />
                                            <Bar dataKey="saved" name="Time Saved (min)" fill="#10B981" radius={[4, 4, 0, 0]} barSize={20} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="w-full h-full flex justify-center items-center text-gray-500 font-medium">Insufficient ETA data</div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

// Sub-component for clean rendering
const StatCard = ({ title, value, icon, textColor }) => (
    <div className="bg-white rounded-3xl p-6 shadow-modern border border-gray-100 flex items-center justify-between backdrop-blur-sm transition-transform hover:-translate-y-1">
        <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{title}</p>
            <h4 className={`text-4xl font-black ${textColor}`}>{value}</h4>
        </div>
        <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 border border-gray-100 flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
            </svg>
        </div>
    </div>
);

export default Performance;

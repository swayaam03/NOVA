import React, { useState, useEffect } from 'react';
import TopBar from '../components/TopBar';
import BottomNavigation from '../components/BottomNavigation';
import { useAuth } from '../context/AuthContext';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

// Simple modal component for Mission Details
const MissionDetailModal = ({ mission, onClose }) => {
    if (!mission) return null;

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl relative animate-in fade-in zoom-in duration-200">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Mission #{mission.missionId}</h2>
                    <span className={`mt-2 inline-block px-3 py-1 text-sm font-semibold rounded-full ${mission.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {mission.status || 'Completed'}
                    </span>
                </div>

                <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-gray-700">
                            <span className="font-bold">From:</span> {mission.source}
                        </div>
                        <div className="flex items-center gap-2 text-gray-700">
                            <span className="font-bold">To:</span> {mission.destination}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <div className="text-sm text-gray-500 font-semibold mb-1">Distance</div>
                            <div className="text-lg font-bold text-gray-900">{mission.distance} km</div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <div className="text-sm text-gray-500 font-semibold mb-1">Signals Cleared</div>
                            <div className="text-lg font-bold text-gray-900">{mission.signalsCleared}</div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <div className="text-sm text-gray-500 font-semibold mb-1">Normal ETA</div>
                            <div className="text-lg font-bold text-gray-900">{mission.normalETA} min</div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <div className="text-sm text-gray-500 font-semibold mb-1">Optimized ETA</div>
                            <div className="text-lg font-bold text-green-600">{mission.optimizedETA} min</div>
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl mt-4 flex items-center justify-between">
                        <span className="font-bold text-blue-900">Total Time Saved</span>
                        <span className="text-xl font-black text-blue-600">{mission.timeSaved} min</span>
                    </div>
                </div>

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

const MissionHistory = () => {
    const { token } = useAuth();
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('latest');
    const [filterBy, setFilterBy] = useState('all');
    const [selectedMission, setSelectedMission] = useState(null);

    useEffect(() => {
        fetchMissions();
    }, []);

    const fetchMissions = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/missions', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setMissions(data);
            } else {
                console.error("Failed to fetch missions");
                // Fallback to empty if fails
                setMissions([]);
            }
        } catch (error) {
            console.error("Error fetching missions:", error);
        } finally {
            setLoading(false);
        }
    };

    // Derived Statistics
    const totalMissions = missions.length;
    const totalTimeSavedMins = missions.reduce((acc, m) => acc + (m.timeSaved || 0), 0);
    const totalTimeSavedStr = `${Math.floor(totalTimeSavedMins / 60)}h ${totalTimeSavedMins % 60}m`;
    const avgSignals = totalMissions > 0 ? Math.round(missions.reduce((acc, m) => acc + (m.signalsCleared || 0), 0) / totalMissions) : 0;
    const fastestResponse = totalMissions > 0 ? Math.min(...missions.map(m => m.timeTaken || Infinity)) : 0;

    // Filter Logic
    const now = new Date();
    const filteredMissions = missions.filter(m => {
        if (filterBy === 'all') return true;

        const missionDate = new Date(m.date);
        const diffHours = (now - missionDate) / (1000 * 60 * 60);

        if (filterBy === '24h') return diffHours <= 24;
        if (filterBy === '7d') return diffHours <= 24 * 7;
        if (filterBy === '30d') return diffHours <= 24 * 30;
        return true;
    });

    // Sort Logic
    const sortedMissions = [...filteredMissions].sort((a, b) => {
        if (sortBy === 'latest') {
            return new Date(b.date) - new Date(a.date);
        } else if (sortBy === 'timeSaved') {
            return (b.timeSaved || 0) - (a.timeSaved || 0);
        } else if (sortBy === 'longestRoute') {
            return (b.distance || 0) - (a.distance || 0);
        }
        return 0;
    });

    // Chart Data Generation
    // 1. Missions per day
    const missionsPerDayObj = {};
    [...missions].reverse().forEach(m => {
        const dateStr = new Date(m.date).toLocaleDateString('en-US', { weekday: 'short' });
        missionsPerDayObj[dateStr] = (missionsPerDayObj[dateStr] || 0) + 1;
    });
    const missionsPerDayData = Object.keys(missionsPerDayObj).map(key => ({
        day: key,
        count: missionsPerDayObj[key]
    })).slice(-7); // Last 7 days

    // 2. Time Saved per mission (last 10)
    const timeSavedData = [...missions].slice(0, 10).reverse().map(m => ({
        name: `#${m.missionId}`,
        timeSaved: m.timeSaved || 0
    }));

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 font-sans">
            <div className="max-w-[1400px] mx-auto min-h-[calc(100vh-48px)] flex flex-col gap-6">

                {/* Header */}
                <div className="relative z-[9999]">
                    <TopBar />
                </div>

                <div className="flex-1 w-full flex flex-col gap-6">

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col gap-2">
                            <div className="text-gray-500 text-sm font-bold uppercase tracking-wider">Total Missions</div>
                            <div className="text-3xl font-black text-gray-900">{totalMissions}</div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col gap-2">
                            <div className="text-gray-500 text-sm font-bold uppercase tracking-wider">Total Time Saved</div>
                            <div className="text-3xl font-black text-green-600">{totalTimeSavedStr}</div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col gap-2">
                            <div className="text-gray-500 text-sm font-bold uppercase tracking-wider">Avg Signals Cleared</div>
                            <div className="text-3xl font-black text-blue-600">{avgSignals}</div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col gap-2">
                            <div className="text-gray-500 text-sm font-bold uppercase tracking-wider">Fastest Response</div>
                            <div className="text-3xl font-black text-purple-600">{fastestResponse} <span className="text-lg">min</span></div>
                        </div>
                    </div>

                    {/* Analytics Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Missions Over Time */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                            <h3 className="text-lg font-bold text-gray-800 mb-6">Missions Over Time (Last 7 Days)</h3>
                            <div className="h-64 w-full">
                                {missionsPerDayData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={missionsPerDayData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                                            <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Bar dataKey="count" fill="#111827" radius={[6, 6, 0, 0]} maxBarSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium">No sufficient data</div>
                                )}
                            </div>
                        </div>

                        {/* Time Saved Per Mission */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                            <h3 className="text-lg font-bold text-gray-800 mb-6">Time Saved (Last 10 Missions)</h3>
                            <div className="h-64 w-full">
                                {timeSavedData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={timeSavedData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                                            <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Bar dataKey="timeSaved" radius={[6, 6, 0, 0]} maxBarSize={40}>
                                                {timeSavedData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.timeSaved > 5 ? '#10B981' : '#34D399'} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium">No sufficient data</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Table Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                        {/* Table Controls */}
                        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                                <button onClick={() => setFilterBy('all')} className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${filterBy === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All Time</button>
                                <button onClick={() => setFilterBy('24h')} className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${filterBy === '24h' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Last 24 Hours</button>
                                <button onClick={() => setFilterBy('7d')} className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${filterBy === '7d' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Last 7 Days</button>
                                <button onClick={() => setFilterBy('30d')} className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${filterBy === '30d' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Last 30 Days</button>
                            </div>
                            <select
                                className="bg-gray-50 border border-gray-200 text-gray-900 text-sm font-bold rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3 outline-none cursor-pointer w-full sm:w-auto"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="latest">Sort by Latest</option>
                                <option value="timeSaved">Highest Time Saved</option>
                                <option value="longestRoute">Longest Route</option>
                            </select>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="bg-gray-50/50 text-gray-500 font-bold border-b border-gray-100 uppercase text-xs tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">Mission details</th>
                                        <th className="px-6 py-4">Route Distance</th>
                                        <th className="px-6 py-4">Time Taken</th>
                                        <th className="px-6 py-4">Signals Cleared</th>
                                        <th className="px-6 py-4">Time Saved</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedMissions.map((mission) => (
                                        <tr
                                            key={mission._id || mission.missionId}
                                            className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors cursor-pointer"
                                            onClick={() => setSelectedMission(mission)}
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className="font-black text-gray-900 hover:text-blue-600 transition-colors">#{mission.missionId}</span>
                                                    <span className="text-xs font-semibold text-gray-500">{mission.source} → {mission.destination}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-gray-700">{mission.distance} km</td>
                                            <td className="px-6 py-4 font-bold text-gray-900">{mission.timeTaken} min</td>
                                            <td className="px-6 py-4">
                                                <span className="bg-blue-100 text-blue-800 text-xs font-black px-3 py-1 rounded-full border border-blue-200">
                                                    {mission.signalsCleared}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {mission.timeSaved > 0 ? (
                                                    <span className="bg-green-100 text-green-800 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1 w-max border border-green-200">
                                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                                                        {mission.timeSaved} min saved
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400 font-bold">No data</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {sortedMissions.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-gray-400 font-medium">
                                                <div className="flex flex-col items-center gap-2">
                                                    <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                                                    No missions found for selected filter.
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Navigation Footer */}
                <div className="flex flex-col gap-4 mt-auto">
                    <BottomNavigation />
                </div>
            </div>

            {/* Mission Detail Modal */}
            <MissionDetailModal
                mission={selectedMission}
                onClose={() => setSelectedMission(null)}
            />
        </div>
    );
};

export default MissionHistory;

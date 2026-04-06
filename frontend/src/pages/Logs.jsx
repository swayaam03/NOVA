import React, { useState, useEffect, useCallback } from 'react';
import TopBar from '../components/TopBar';
import { useAuth } from '../context/AuthContext';
import { getMissions } from '../services/missionService';
import socket from '../services/socket';

// ─── Toast Notification Component ───────────────────────────────
const Toast = ({ message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`fixed top-6 right-6 z-[10000] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.12)] border backdrop-blur-md animate-[toastSlideIn_0.35s_ease-out] ${
            type === 'started' 
                ? 'bg-amber-50/95 border-amber-200 text-amber-900' 
                : 'bg-green-50/95 border-green-200 text-green-900'
        }`}>
            <span className="text-lg">{type === 'started' ? '🚨' : '✅'}</span>
            <span className="font-bold text-sm">{message}</span>
            <button onClick={onClose} className="ml-2 text-current opacity-40 hover:opacity-100 transition-opacity">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
};

// ─── Main Logs Component ────────────────────────────────────────
const Logs = () => {
    const { token } = useAuth();
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [toast, setToast] = useState(null);
    const [selectedMission, setSelectedMission] = useState(null);

    // ─── Fetch Missions ───────────────────────────────────
    const fetchMissions = useCallback(async () => {
        try {
            const data = await getMissions(token);
            setMissions(data);
        } catch (error) {
            console.error('Error fetching missions:', error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchMissions();
    }, [fetchMissions]);

    // ─── Real-Time Socket Updates ─────────────────────────
    useEffect(() => {
        const handleMissionStarted = (mission) => {
            setMissions(prev => [mission, ...prev]);
            setToast({ message: `Mission ${mission.missionId} started — ${mission.source} → ${mission.destination}`, type: 'started' });
        };

        const handleMissionCompleted = (mission) => {
            setMissions(prev => prev.map(m => 
                m.missionId === mission.missionId ? mission : m
            ));
            setToast({ message: `Mission ${mission.missionId} completed — ${mission.timeSaved || 0} min saved`, type: 'completed' });
        };

        socket.on('mission:started', handleMissionStarted);
        socket.on('mission:completed', handleMissionCompleted);

        return () => {
            socket.off('mission:started', handleMissionStarted);
            socket.off('mission:completed', handleMissionCompleted);
        };
    }, []);

    // ─── Derived Data ─────────────────────────────────────
    const totalTrips = missions.length;
    const activeTrips = missions.filter(m => m.status === 'In Progress').length;
    const completedTrips = missions.filter(m => m.status === 'Completed').length;
    const totalTimeSaved = missions.reduce((acc, m) => acc + (m.timeSaved || 0), 0);
    const avgSignals = totalTrips > 0 
        ? Math.round(missions.reduce((acc, m) => acc + (m.signalsCleared || 0), 0) / totalTrips) 
        : 0;

    // ─── Filtered + Searched Data ─────────────────────────
    const filteredMissions = missions
        .filter(m => {
            if (statusFilter === 'ongoing') return m.status === 'In Progress';
            if (statusFilter === 'completed') return m.status === 'Completed';
            return true;
        })
        .filter(m => {
            if (!searchQuery.trim()) return true;
            const q = searchQuery.toLowerCase();
            return (
                (m.ambulanceId || '').toLowerCase().includes(q) ||
                (m.missionId || '').toLowerCase().includes(q) ||
                (m.source || '').toLowerCase().includes(q) ||
                (m.destination || '').toLowerCase().includes(q)
            );
        });

    // ─── Format Helpers ───────────────────────────────────
    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + 
               ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    };

    const formatTimeSaved = (mins) => {
        if (!mins || mins === 0) return '—';
        if (mins >= 60) return `${Math.floor(mins / 60)}h ${mins % 60}m`;
        return `${mins} min`;
    };

    // ─── Loading State ────────────────────────────────────
    if (loading) {
        return (
            <>
                <TopBar />
                <div className="flex-1 flex items-center justify-center min-h-[500px]">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-14 h-14 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin"></div>
                        <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Loading trip logs...</span>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="relative z-[9999]">
                <TopBar />
            </div>

            <div className="flex-1 w-full flex flex-col gap-6">

                {/* ─── Page Header ─── */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                            📋 Trip Logs
                            <span className="relative flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                            </span>
                        </h1>
                        <p className="text-sm text-gray-500 font-medium mt-1">Real-time emergency mission tracking & admin logging</p>
                    </div>
                    <button
                        onClick={fetchMissions}
                        className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-gray-800 active:scale-[0.97] transition-all shadow-sm"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Refresh
                    </button>
                </div>

                {/* ─── Summary Cards ─── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-1.5 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-base">🚑</div>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Trips</span>
                        </div>
                        <span className="text-3xl font-black text-gray-900 ml-10">{totalTrips}</span>
                    </div>

                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-1.5 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-base">🔄</div>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Now</span>
                        </div>
                        <span className="text-3xl font-black text-amber-600 ml-10">{activeTrips}</span>
                    </div>

                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-1.5 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-base">⏱</div>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Time Saved</span>
                        </div>
                        <span className="text-3xl font-black text-green-600 ml-10">{formatTimeSaved(totalTimeSaved)}</span>
                    </div>

                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-1.5 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-base">🚦</div>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Avg Signals</span>
                        </div>
                        <span className="text-3xl font-black text-blue-600 ml-10">{avgSignals}</span>
                    </div>
                </div>

                {/* ─── Filters & Search ─── */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        {/* Status Filter Pills */}
                        <div className="flex items-center gap-2">
                            {[
                                { key: 'all', label: 'All', count: totalTrips },
                                { key: 'ongoing', label: 'Ongoing', count: activeTrips },
                                { key: 'completed', label: 'Completed', count: completedTrips }
                            ].map(f => (
                                <button
                                    key={f.key}
                                    onClick={() => setStatusFilter(f.key)}
                                    className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                                        statusFilter === f.key
                                            ? 'bg-gray-900 text-white shadow-sm'
                                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-100'
                                    }`}
                                >
                                    {f.label}
                                    <span className={`ml-1.5 text-xs ${statusFilter === f.key ? 'text-gray-400' : 'text-gray-400'}`}>
                                        {f.count}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Search Input */}
                        <div className="relative w-full sm:w-72">
                            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search by Ambulance ID, Mission ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* ─── Trip Table ─── */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm" id="trip-logs-table">
                            <thead className="bg-gray-50/80 text-gray-500 font-bold border-b border-gray-100 uppercase text-xs tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Ambulance ID</th>
                                    <th className="px-6 py-4">Route</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Time Taken</th>
                                    <th className="px-6 py-4">Time Saved</th>
                                    <th className="px-6 py-4">Signals</th>
                                    <th className="px-6 py-4">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredMissions.map((mission) => (
                                    <tr
                                        key={mission._id || mission.missionId}
                                        className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors cursor-pointer group"
                                        onClick={() => setSelectedMission(mission)}
                                    >
                                        {/* Ambulance ID */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black ${
                                                    mission.status === 'In Progress' 
                                                        ? 'bg-amber-100 text-amber-700' 
                                                        : 'bg-green-100 text-green-700'
                                                }`}>
                                                    🚑
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-black text-gray-900 group-hover:text-blue-600 transition-colors">
                                                        {mission.ambulanceId || 'AMB-001'}
                                                    </span>
                                                    <span className="text-[11px] font-semibold text-gray-400">#{mission.missionId}</span>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Route */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                                <span className="max-w-[120px] truncate">{mission.source}</span>
                                                <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                                </svg>
                                                <span className="max-w-[120px] truncate">{mission.destination}</span>
                                            </div>
                                        </td>

                                        {/* Status Badge */}
                                        <td className="px-6 py-4">
                                            {mission.status === 'In Progress' ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-50 text-amber-700 border border-amber-200">
                                                    <span className="relative flex h-2 w-2">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                                                    </span>
                                                    Ongoing
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-green-50 text-green-700 border border-green-200">
                                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                    Completed
                                                </span>
                                            )}
                                        </td>

                                        {/* Time Taken */}
                                        <td className="px-6 py-4 font-bold text-gray-900">
                                            {mission.timeTaken ? `${mission.timeTaken} min` : '—'}
                                        </td>

                                        {/* Time Saved */}
                                        <td className="px-6 py-4">
                                            {mission.timeSaved > 0 ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-green-100 text-green-800 border border-green-200">
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                                    </svg>
                                                    {mission.timeSaved} min
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 font-medium">—</span>
                                            )}
                                        </td>

                                        {/* Signals Cleared */}
                                        <td className="px-6 py-4">
                                            <span className="bg-blue-50 text-blue-700 text-xs font-black px-2.5 py-1 rounded-full border border-blue-200">
                                                {mission.signalsCleared || 0}
                                            </span>
                                        </td>

                                        {/* Date */}
                                        <td className="px-6 py-4 text-sm text-gray-500 font-medium whitespace-nowrap">
                                            {formatDate(mission.startTime || mission.date)}
                                        </td>
                                    </tr>
                                ))}

                                {/* Empty State */}
                                {filteredMissions.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-16 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center">
                                                    <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                </div>
                                                <div className="text-sm font-bold text-gray-400">
                                                    {searchQuery 
                                                        ? `No trips matching "${searchQuery}"`
                                                        : statusFilter !== 'all'
                                                            ? `No ${statusFilter} trips found`
                                                            : 'No emergency trips recorded yet'
                                                    }
                                                </div>
                                                <p className="text-xs text-gray-400 font-medium max-w-sm">
                                                    Trips will appear here automatically when emergency missions are initiated from the Ambulance Routing system.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer row count */}
                    {filteredMissions.length > 0 && (
                        <div className="px-6 py-3 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center">
                            <span className="text-xs font-bold text-gray-400">
                                Showing {filteredMissions.length} of {totalTrips} trips
                            </span>
                            <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                Auto-updating via WebSocket
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* ─── Mission Detail Modal ─── */}
            {selectedMission && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setSelectedMission(null)}>
                    <div 
                        className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl relative animate-[modalPop_0.25s_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedMission(null)}
                            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-800 hover:bg-gray-200 transition-all"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Header */}
                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center text-lg">🚑</div>
                                <div>
                                    <h2 className="text-xl font-black text-gray-900">{selectedMission.ambulanceId || 'AMB-001'}</h2>
                                    <span className="text-xs font-bold text-gray-400">#{selectedMission.missionId}</span>
                                </div>
                            </div>
                            <span className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 text-xs font-black rounded-full ${
                                selectedMission.status === 'Completed' 
                                    ? 'bg-green-50 text-green-700 border border-green-200' 
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                                {selectedMission.status === 'Completed' ? '✅' : '🔄'} {selectedMission.status}
                            </span>
                        </div>

                        {/* Route */}
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-5">
                            <div className="flex items-center gap-3">
                                <div className="flex flex-col items-center gap-1">
                                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                                    <div className="w-0.5 h-8 bg-gray-200 rounded-full"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                                </div>
                                <div className="flex-1 flex flex-col gap-4">
                                    <div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Source</div>
                                        <div className="text-sm font-bold text-gray-800">{selectedMission.source}</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Destination</div>
                                        <div className="text-sm font-bold text-gray-800">{selectedMission.destination}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-3 mb-5">
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Distance</div>
                                <div className="text-lg font-black text-gray-900">{selectedMission.distance || 0} km</div>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Signals Cleared</div>
                                <div className="text-lg font-black text-blue-600">{selectedMission.signalsCleared || 0}</div>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Normal ETA</div>
                                <div className="text-lg font-black text-gray-900">{selectedMission.normalETA || 0} min</div>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Optimized ETA</div>
                                <div className="text-lg font-black text-green-600">{selectedMission.optimizedETA || 0} min</div>
                            </div>
                        </div>

                        {/* Time Saved Highlight */}
                        {selectedMission.timeSaved > 0 && (
                            <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex items-center justify-between">
                                <span className="font-bold text-green-900 text-sm">⏱ Total Time Saved</span>
                                <span className="text-2xl font-black text-green-600">{selectedMission.timeSaved} min</span>
                            </div>
                        )}

                        {/* Time Info */}
                        <div className="mt-5 pt-4 border-t border-gray-100 flex justify-between text-xs text-gray-400 font-medium">
                            <span>Started: {formatDate(selectedMission.startTime)}</span>
                            {selectedMission.endTime && <span>Ended: {formatDate(selectedMission.endTime)}</span>}
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Toast Notification ─── */}
            {toast && (
                <Toast 
                    message={toast.message} 
                    type={toast.type} 
                    onClose={() => setToast(null)} 
                />
            )}

            {/* ─── Animations ─── */}
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes toastSlideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes modalPop {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}} />
        </>
    );
};

export default Logs;

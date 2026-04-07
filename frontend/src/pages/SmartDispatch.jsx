import React, { useState, useEffect, useCallback } from 'react';
import TopBar from '../components/TopBar';
import { apiUrl, authHeaders } from '../services/api';
import { useAuth } from '../context/AuthContext';
import socket from '../services/socket';

const SmartDispatch = () => {
    const { token } = useAuth();
    const [requests, setRequests] = useState([]);
    const [ambulances, setAmbulances] = useState([]);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [recommendation, setRecommendation] = useState(null);
    const [loadingRec, setLoadingRec] = useState(false);
    const [assigning, setAssigning] = useState(false);
    const [manualAmbulance, setManualAmbulance] = useState('');
    const [loading, setLoading] = useState(true);
    const [successMsg, setSuccessMsg] = useState('');

    // ─── Fetch Data ──────────────────────────
    const fetchRequests = useCallback(async () => {
        try {
            const res = await fetch(apiUrl('/api/requests'), {
                headers: authHeaders(token)
            });
            if (res.ok) {
                const data = await res.json();
                setRequests(data);
            }
        } catch (err) {
            console.error('Error fetching requests:', err);
        }
    }, [token]);

    const fetchAmbulances = useCallback(async () => {
        try {
            const res = await fetch(apiUrl('/api/dispatch/ambulances'), {
                headers: authHeaders(token)
            });
            if (res.ok) {
                const data = await res.json();
                setAmbulances(data);
            }
        } catch (err) {
            console.error('Error fetching ambulances:', err);
        }
    }, [token]);

    useEffect(() => {
        const init = async () => {
            await Promise.all([fetchRequests(), fetchAmbulances()]);
            setLoading(false);
        };
        init();
        const interval = setInterval(() => {
            fetchRequests();
            fetchAmbulances();
        }, 10000);

        // Real-time updates
        socket.on('request:new', fetchRequests);
        socket.on('dispatch:assigned', () => {
            fetchRequests();
            fetchAmbulances();
        });

        return () => {
            clearInterval(interval);
            socket.off('request:new', fetchRequests);
            socket.off('dispatch:assigned');
        };
    }, [fetchRequests, fetchAmbulances]);

    // ─── Fetch Recommendation ────────────────
    const fetchRecommendation = async (requestId) => {
        setLoadingRec(true);
        setRecommendation(null);
        try {
            const res = await fetch(apiUrl(`/api/dispatch/recommend/${requestId}`), {
                headers: authHeaders(token)
            });
            if (res.ok) {
                const data = await res.json();
                setRecommendation(data);
            }
        } catch (err) {
            console.error('Error fetching recommendation:', err);
        } finally {
            setLoadingRec(false);
        }
    };

    const handleSelectRequest = (req) => {
        setSelectedRequest(req);
        setSuccessMsg('');
        setManualAmbulance('');
        if (req.status === 'PENDING') {
            fetchRecommendation(req._id);
        } else {
            setRecommendation(null);
        }
    };

    // ─── Assign Ambulance ────────────────────
    const handleAssign = async (ambulanceId) => {
        if (!selectedRequest) return;
        setAssigning(true);
        try {
            const res = await fetch(apiUrl(`/api/dispatch/assign/${selectedRequest._id}`), {
                method: 'POST',
                headers: authHeaders(token),
                body: JSON.stringify({ ambulanceId })
            });
            if (res.ok) {
                setSuccessMsg(`🚑 ${ambulanceId} assigned to ${selectedRequest.patientName}`);
                setSelectedRequest(null);
                setRecommendation(null);
                await Promise.all([fetchRequests(), fetchAmbulances()]);
            }
        } catch (err) {
            console.error('Error assigning:', err);
        } finally {
            setAssigning(false);
        }
    };

    // ─── Helpers ─────────────────────────────
    const getStatusBadge = (status) => {
        const map = {
            PENDING:   { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Pending' },
            ACCEPTED:  { bg: 'bg-blue-100',  text: 'text-blue-700',  dot: 'bg-blue-500',  label: 'Assigned' },
            EN_ROUTE:  { bg: 'bg-blue-100',  text: 'text-blue-700',  dot: 'bg-blue-500',  label: 'En Route' },
            COMPLETED: { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Completed' },
            REJECTED:  { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: 'Rejected' },
        };
        const c = map[status] || map.PENDING;
        return (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide ${c.bg} ${c.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`}></span>
                {c.label}
            </span>
        );
    };

    const formatTime = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const getIllnessIcon = (illness) => {
        const icons = {
            'Heart Attack': '❤️', 'Accident': '🚗', 'Breathing Issue': '🫁',
            'Burns': '🔥', 'Pregnancy': '🤰', 'Stroke': '🧠', 'Other': '🩺',
        };
        return icons[illness] || '🩺';
    };

    const pendingCount = requests.filter(r => r.status === 'PENDING').length;
    const activeCount = requests.filter(r => ['ACCEPTED', 'EN_ROUTE'].includes(r.status)).length;
    const availableAmbCount = ambulances.filter(a => a.status === 'available').length;

    if (loading) {
        return (
            <>
                <div className="relative z-[9999]"><TopBar /></div>
                <div className="flex-1 flex items-center justify-center min-h-[500px]">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                        <p className="text-gray-500 font-bold animate-pulse">Initializing Dispatch Engine...</p>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="relative z-[9999]"><TopBar /></div>

            {/* Success Toast */}
            {successMsg && (
                <div className="fixed top-6 right-6 z-[10000] bg-emerald-500 text-white px-6 py-3 rounded-2xl shadow-lg shadow-emerald-500/30 font-bold text-sm animate-[slideIn_0.3s_ease-out] flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                    {successMsg}
                </div>
            )}

            <div className="flex-1 w-full flex flex-col gap-6">

                {/* ─── Summary Strip ──────────────── */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-xl">📋</div>
                        <div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Pending</div>
                            <div className="text-2xl font-black text-amber-600">{pendingCount}</div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-xl">🚑</div>
                        <div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Active Missions</div>
                            <div className="text-2xl font-black text-blue-600">{activeCount}</div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-xl">✅</div>
                        <div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Fleet Available</div>
                            <div className="text-2xl font-black text-emerald-600">{availableAmbCount}<span className="text-sm text-gray-400 font-bold">/{ambulances.length}</span></div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-xl">🧠</div>
                        <div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Total Requests</div>
                            <div className="text-2xl font-black text-purple-600">{requests.length}</div>
                        </div>
                    </div>
                </div>

                {/* ─── Main Two-Column ────────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 flex-1 min-h-0">

                    {/* LEFT: Request List */}
                    <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
                        <div className="p-5 border-b border-gray-100 flex justify-between items-center shrink-0">
                            <div>
                                <h2 className="text-lg font-black text-gray-900">Incoming Requests</h2>
                                <p className="text-xs text-gray-400 font-medium mt-0.5">{requests.length} total requests</p>
                            </div>
                            {pendingCount > 0 && (
                                <span className="bg-red-500 text-white text-xs font-black px-2.5 py-1 rounded-full animate-pulse">
                                    {pendingCount} new
                                </span>
                            )}
                        </div>
                        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
                            {requests.length === 0 ? (
                                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                                    <span className="text-4xl mb-3">📭</span>
                                    <p className="text-gray-500 font-bold">No requests yet</p>
                                    <p className="text-xs text-gray-400 mt-1">Incoming requests will appear here</p>
                                </div>
                            ) : (
                                requests.map(req => (
                                    <div
                                        key={req._id}
                                        onClick={() => handleSelectRequest(req)}
                                        className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                            selectedRequest?._id === req._id
                                                ? 'border-blue-300 bg-blue-50/50 shadow-sm ring-2 ring-blue-200'
                                                : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">{getIllnessIcon(req.illness)}</span>
                                                <div>
                                                    <h4 className="font-bold text-sm text-gray-900">{req.patientName}</h4>
                                                    <p className="text-[10px] text-gray-400 font-bold">{req.requestId}</p>
                                                </div>
                                            </div>
                                            {getStatusBadge(req.status)}
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-gray-500 font-semibold">
                                            <span className="flex items-center gap-1">📍 {req.pickupLocation}</span>
                                            <span className="text-gray-300">→</span>
                                            <span className="flex items-center gap-1">🏥 {req.hospital}</span>
                                        </div>
                                        <div className="flex justify-between items-center mt-2">
                                            <span className="text-[10px] text-gray-400 font-bold">
                                                <svg className="w-3 h-3 inline mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth={2} /><polyline points="12 6 12 12 16 14" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
                                                {formatTime(req.createdAt)}
                                            </span>
                                            {req.assignedAmbulance && (
                                                <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                                    🚑 {req.assignedAmbulance}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* RIGHT: Recommendation Panel */}
                    <div className="lg:col-span-3 flex flex-col gap-6">
                        {!selectedRequest ? (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 flex-1 flex flex-col items-center justify-center p-12 text-center">
                                <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center text-4xl border border-gray-100 mb-4">🧠</div>
                                <h3 className="text-xl font-black text-gray-900 mb-1">Smart Dispatch Engine</h3>
                                <p className="text-sm text-gray-400 font-medium max-w-sm">
                                    Select a pending request from the left panel to get an AI-powered ambulance recommendation based on distance, traffic, and availability.
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Request Details Card */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                    <div className="flex justify-between items-start mb-5">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-2xl">{getIllnessIcon(selectedRequest.illness)}</span>
                                                <h2 className="text-xl font-black text-gray-900">{selectedRequest.patientName}</h2>
                                            </div>
                                            <p className="text-xs text-gray-400 font-bold">{selectedRequest.requestId} • {selectedRequest.illness}</p>
                                        </div>
                                        {getStatusBadge(selectedRequest.status)}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">📍 Pickup Location</p>
                                            <p className="text-sm font-bold text-gray-800">{selectedRequest.pickupLocation}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">🏥 Hospital</p>
                                            <p className="text-sm font-bold text-gray-800">{selectedRequest.hospital}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Recommendation Card */}
                                {selectedRequest.status === 'PENDING' && (
                                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                        <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <span className="w-6 h-6 bg-blue-500 rounded-lg flex items-center justify-center text-white text-xs">🧠</span>
                                            Dispatch Recommendation
                                        </h3>

                                        {loadingRec ? (
                                            <div className="flex flex-col items-center justify-center py-8 gap-3">
                                                <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                                                <p className="text-sm text-gray-400 font-bold animate-pulse">Analyzing routes & availability...</p>
                                            </div>
                                        ) : recommendation?.recommended ? (
                                            <>
                                                {/* Recommended Unit */}
                                                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5 mb-4">
                                                    <div className="flex justify-between items-center mb-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-2xl shadow-lg shadow-blue-500/30">
                                                                🚑
                                                            </div>
                                                            <div>
                                                                <p className="text-[10px] font-black text-blue-400 uppercase tracking-wider">Recommended Unit</p>
                                                                <p className="text-xl font-black text-blue-900">{recommendation.recommended.id}</p>
                                                            </div>
                                                        </div>
                                                        <span className="bg-emerald-100 text-emerald-700 text-xs font-black px-3 py-1.5 rounded-full">
                                                            Best Match
                                                        </span>
                                                    </div>

                                                    <div className="grid grid-cols-3 gap-3 mb-4">
                                                        <div className="bg-white/70 rounded-xl p-3 backdrop-blur-sm">
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Distance</p>
                                                            <p className="text-lg font-black text-gray-900">{recommendation.recommended.distance} <span className="text-xs">km</span></p>
                                                        </div>
                                                        <div className="bg-white/70 rounded-xl p-3 backdrop-blur-sm">
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Traffic</p>
                                                            <p className={`text-lg font-black ${
                                                                recommendation.recommended.traffic === 'Low' ? 'text-emerald-600' :
                                                                recommendation.recommended.traffic === 'Medium' ? 'text-amber-600' : 'text-red-600'
                                                            }`}>{recommendation.recommended.traffic}</p>
                                                        </div>
                                                        <div className="bg-white/70 rounded-xl p-3 backdrop-blur-sm">
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">ETA</p>
                                                            <p className="text-lg font-black text-blue-600">{recommendation.recommended.eta} <span className="text-xs">min</span></p>
                                                        </div>
                                                    </div>

                                                    <div className="bg-white/60 rounded-xl px-4 py-2.5 border border-blue-100">
                                                        <p className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
                                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                            {recommendation.reason}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Alternatives */}
                                                {recommendation.alternatives?.length > 0 && (
                                                    <div className="mb-5">
                                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Other Available Units</p>
                                                        <div className="flex gap-2 overflow-x-auto pb-1">
                                                            {recommendation.alternatives.map(alt => (
                                                                <div key={alt.id} className="flex-shrink-0 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 flex items-center gap-3 min-w-[160px]">
                                                                    <span className="text-lg">🚑</span>
                                                                    <div>
                                                                        <p className="text-xs font-black text-gray-800">{alt.id}</p>
                                                                        <p className="text-[10px] text-gray-400 font-bold">{alt.distance} km • {alt.eta} min</p>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Action Buttons */}
                                                <div className="flex flex-col sm:flex-row gap-3">
                                                    <button
                                                        onClick={() => handleAssign(recommendation.recommended.id)}
                                                        disabled={assigning}
                                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-60"
                                                    >
                                                        {assigning ? (
                                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                                        ) : (
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                                                        )}
                                                        Auto Assign {recommendation.recommended.id}
                                                    </button>

                                                    <div className="flex-1 flex gap-2">
                                                        <select
                                                            value={manualAmbulance}
                                                            onChange={(e) => setManualAmbulance(e.target.value)}
                                                            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                                                        >
                                                            <option value="">Manual Override...</option>
                                                            {ambulances.filter(a => a.status === 'available').map(a => (
                                                                <option key={a.id} value={a.id}>{a.id} — {a.baseLocation}</option>
                                                            ))}
                                                        </select>
                                                        <button
                                                            onClick={() => manualAmbulance && handleAssign(manualAmbulance)}
                                                            disabled={!manualAmbulance || assigning}
                                                            className="bg-gray-900 text-white font-bold px-4 py-3 rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-40 text-sm"
                                                        >
                                                            Assign
                                                        </button>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="text-center py-8">
                                                <span className="text-4xl mb-3 block">⚠️</span>
                                                <p className="text-gray-700 font-bold">No ambulances available</p>
                                                <p className="text-xs text-gray-400 mt-1">All units are currently on active missions</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Already Assigned Info */}
                                {selectedRequest.status !== 'PENDING' && selectedRequest.assignedAmbulance && (
                                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-lg">✅</div>
                                            <div>
                                                <p className="text-sm font-black text-gray-900">Already Dispatched</p>
                                                <p className="text-xs text-gray-400 font-medium">This request has been assigned</p>
                                            </div>
                                        </div>
                                        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                                            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-wider mb-1">Assigned Unit</p>
                                            <p className="text-xl font-black text-emerald-800">🚑 {selectedRequest.assignedAmbulance}</p>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {/* ─── Fleet Overview ──────────── */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-5 border-b border-gray-100">
                                <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider">Fleet Overview</h3>
                                <p className="text-xs text-gray-400 font-medium mt-0.5">{ambulances.length} total units</p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50/50 text-gray-500 font-bold border-b border-gray-100 uppercase text-[10px] tracking-wider">
                                        <tr>
                                            <th className="px-5 py-3">Unit</th>
                                            <th className="px-5 py-3">Base Location</th>
                                            <th className="px-5 py-3">Status</th>
                                            <th className="px-5 py-3">Mission</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ambulances.map(amb => (
                                            <tr key={amb.id} className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors">
                                                <td className="px-5 py-3 font-black text-gray-900 text-sm">🚑 {amb.id}</td>
                                                <td className="px-5 py-3 text-gray-600 font-medium text-xs">{amb.baseLocation}</td>
                                                <td className="px-5 py-3">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide ${
                                                        amb.status === 'available'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-red-100 text-red-700'
                                                    }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${amb.status === 'available' ? 'bg-emerald-500' : 'bg-red-500'} ${amb.status === 'available' ? 'animate-pulse' : ''}`}></span>
                                                        {amb.status === 'available' ? 'Available' : 'Busy'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 text-xs font-bold text-gray-400">
                                                    {amb.currentMission ? (
                                                        <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{amb.currentMission}</span>
                                                    ) : '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes slideIn { from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); } }
            `}} />
        </>
    );
};

export default SmartDispatch;

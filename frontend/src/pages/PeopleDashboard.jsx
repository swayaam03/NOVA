import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiUrl, authHeaders } from '../services/api';
import { LOCATIONS } from '../data/locations';
import socket from '../services/socket';

const ILLNESSES = [
    'Heart Attack',
    'Accident',
    'Breathing Issue',
    'Burns',
    'Pregnancy',
    'Stroke',
    'Other',
];

const STATUS_STEPS = [
    { key: 'PENDING', label: 'Request Sent', icon: '📤', color: 'bg-amber-500' },
    { key: 'ACCEPTED', label: 'Accepted', icon: '✅', color: 'bg-blue-500' },
    { key: 'EN_ROUTE', label: 'On the Way', icon: '🚑', color: 'bg-green-500' },
    { key: 'COMPLETED', label: 'Arrived', icon: '🏥', color: 'bg-green-600' },
];

const PeopleDashboard = () => {
    const { token, user } = useAuth();
    const [hospital, setHospital] = useState('');
    const [pickupLocation, setPickupLocation] = useState('');
    const [patientName, setPatientName] = useState('');
    const [illness, setIllness] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeRequest, setActiveRequest] = useState(null);

    // Fetch most recent active request on mount
    useEffect(() => {
        const fetchMyRequests = async () => {
            try {
                const res = await fetch(apiUrl('/api/requests/my'), {
                    headers: authHeaders(token)
                });
                if (res.ok) {
                    const data = await res.json();
                    const active = data.find(r => !['COMPLETED', 'REJECTED'].includes(r.status));
                    if (active) setActiveRequest(active);
                }
            } catch (err) {
                console.error('Error fetching requests:', err);
            }
        };
        fetchMyRequests();
    }, [token]);

    // Real-time status updates
    useEffect(() => {
        const handleStatusUpdate = (data) => {
            if (activeRequest && data.requestId === activeRequest.requestId) {
                setActiveRequest(prev => ({
                    ...prev,
                    status: data.status,
                    assignedAmbulance: data.ambulanceId || prev?.assignedAmbulance
                }));
            }
        };

        const handleAccepted = (request) => {
            if (activeRequest && request.requestId === activeRequest.requestId) {
                setActiveRequest(prev => ({
                    ...prev,
                    status: 'ACCEPTED',
                    assignedAmbulance: request.assignedAmbulance
                }));
            }
        };

        const handleRejected = (request) => {
            if (activeRequest && request.requestId === activeRequest.requestId) {
                setActiveRequest(prev => ({ ...prev, status: 'REJECTED' }));
            }
        };

        socket.on('request:statusUpdate', handleStatusUpdate);
        socket.on('request:accepted', handleAccepted);
        socket.on('request:rejected', handleRejected);

        return () => {
            socket.off('request:statusUpdate', handleStatusUpdate);
            socket.off('request:accepted', handleAccepted);
            socket.off('request:rejected', handleRejected);
        };
    }, [activeRequest]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const res = await fetch(apiUrl('/api/requests'), {
                method: 'POST',
                headers: authHeaders(token),
                body: JSON.stringify({ patientName, illness, hospital, pickupLocation })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Request failed');

            setActiveRequest(data);
            // Reset form
            setPatientName('');
            setIllness('');
            setHospital('');
            setPickupLocation('');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleNewRequest = () => {
        setActiveRequest(null);
    };

    const currentStep = activeRequest
        ? STATUS_STEPS.findIndex(s => s.key === activeRequest.status)
        : -1;

    // ─── Active Request: Status Tracker ───
    if (activeRequest && !['REJECTED'].includes(activeRequest.status)) {
        return (
            <div className="flex flex-col gap-5 animate-[fadeIn_0.3s_ease-out]">
                {/* Header */}
                <div className="text-center">
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Emergency Status</h1>
                    <p className="text-sm text-gray-500 font-medium mt-1">Tracking your ambulance request</p>
                </div>

                {/* Status Card */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Request Info Header */}
                    <div className="bg-gradient-to-r from-red-500 to-orange-500 px-6 py-5 text-white">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Request ID</p>
                                <p className="text-lg font-black mt-0.5">{activeRequest.requestId}</p>
                            </div>
                            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">
                                {activeRequest.status}
                            </span>
                        </div>
                    </div>

                    {/* Patient Details */}
                    <div className="px-6 py-4 border-b border-gray-50">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Patient</p>
                                <p className="text-sm font-bold text-gray-900 mt-0.5">{activeRequest.patientName}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Illness</p>
                                <p className="text-sm font-bold text-red-600 mt-0.5">{activeRequest.illness}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pickup Location</p>
                                <p className="text-sm font-bold text-gray-900 mt-0.5">📍 {activeRequest.pickupLocation}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Hospital</p>
                                <p className="text-sm font-bold text-gray-900 mt-0.5">🏥 {activeRequest.hospital}</p>
                            </div>
                        </div>
                    </div>

                    {/* Assigned Ambulance */}
                    {activeRequest.assignedAmbulance && (
                        <div className="px-6 py-3 bg-green-50 border-b border-green-100 flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-lg">🚑</div>
                            <div>
                                <p className="text-[10px] font-bold text-green-600 uppercase tracking-wider">Assigned Ambulance</p>
                                <p className="text-sm font-black text-green-900">{activeRequest.assignedAmbulance}</p>
                            </div>
                        </div>
                    )}

                    {/* Status Stepper */}
                    <div className="px-6 py-6">
                        <div className="flex flex-col gap-0">
                            {STATUS_STEPS.map((step, index) => {
                                const isActive = index === currentStep;
                                const isCompleted = index < currentStep;

                                return (
                                    <div key={step.key} className="flex items-start gap-4">
                                        <div className="flex flex-col items-center">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all ${
                                                isCompleted ? 'bg-green-100 text-green-600' :
                                                isActive ? `${step.color} text-white shadow-lg animate-pulse` :
                                                'bg-gray-100 text-gray-400'
                                            }`}>
                                                {isCompleted ? '✓' : step.icon}
                                            </div>
                                            {index < STATUS_STEPS.length - 1 && (
                                                <div className={`w-0.5 h-10 ${
                                                    isCompleted ? 'bg-green-300' : 'bg-gray-200'
                                                }`}></div>
                                            )}
                                        </div>
                                        <div className="pt-2">
                                            <p className={`text-sm font-bold ${
                                                isActive ? 'text-gray-900' :
                                                isCompleted ? 'text-green-600' :
                                                'text-gray-400'
                                            }`}>
                                                {step.label}
                                            </p>
                                            {isActive && (
                                                <p className="text-xs text-gray-500 font-medium mt-0.5">
                                                    {step.key === 'PENDING' && 'Waiting for ambulance to accept...'}
                                                    {step.key === 'ACCEPTED' && 'Ambulance is preparing departure'}
                                                    {step.key === 'EN_ROUTE' && 'Ambulance is on the way to you'}
                                                    {step.key === 'COMPLETED' && 'Ambulance has arrived!'}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* New Request Button */}
                {activeRequest.status === 'COMPLETED' && (
                    <button
                        onClick={handleNewRequest}
                        className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl shadow-sm hover:bg-gray-800 active:scale-[0.98] transition-all text-sm"
                    >
                        Make New Request
                    </button>
                )}

                <style dangerouslySetInnerHTML={{ __html: `
                    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                `}} />
            </div>
        );
    }

    // ─── Request Form ─────────────────────────────────────
    return (
        <div className="flex flex-col gap-5 animate-[fadeIn_0.3s_ease-out]">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">Request Ambulance</h1>
                <p className="text-sm text-gray-500 font-medium mt-1">Get emergency help immediately</p>
            </div>

            {/* Emergency Icon */}
            <div className="flex justify-center">
                <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center text-4xl border-2 border-red-100 shadow-sm">
                    🚑
                </div>
            </div>

            {/* Rejected Notice */}
            {activeRequest?.status === 'REJECTED' && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center">
                    <p className="text-sm font-bold text-red-700">Your previous request was declined.</p>
                    <p className="text-xs text-red-500 mt-1">Please submit a new request below.</p>
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col gap-5">
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-lg text-sm text-red-700 font-medium">
                        {error}
                    </div>
                )}

                {/* Pickup Location */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        📍 Patient Location (Where to come)
                    </label>
                    <select
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        required
                        className="w-full bg-gray-50 border border-gray-200 text-gray-800 text-sm font-semibold rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500 p-3.5 outline-none transition-all"
                    >
                        <option value="">Select patient location...</option>
                        {LOCATIONS.map(loc => (
                            <option key={loc.id} value={loc.name}>{loc.name}</option>
                        ))}
                    </select>
                </div>

                {/* Hospital */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        🏥 Destination Hospital
                    </label>
                    <select
                        value={hospital}
                        onChange={(e) => setHospital(e.target.value)}
                        required
                        className="w-full bg-gray-50 border border-gray-200 text-gray-800 text-sm font-semibold rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500 p-3.5 outline-none transition-all"
                    >
                        <option value="">Select hospital...</option>
                        {LOCATIONS.filter(loc => loc.name !== pickupLocation).map(loc => (
                            <option key={loc.id} value={loc.name}>{loc.name}</option>
                        ))}
                    </select>
                </div>

                {/* Patient Name */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        👤 Patient Name
                    </label>
                    <input
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        required
                        placeholder="Enter patient's full name"
                        className="w-full bg-gray-50 border border-gray-200 text-gray-800 text-sm font-semibold rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500 p-3.5 outline-none transition-all placeholder:text-gray-400"
                    />
                </div>

                {/* Illness */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        🩺 Emergency Type
                    </label>
                    <select
                        value={illness}
                        onChange={(e) => setIllness(e.target.value)}
                        required
                        className="w-full bg-gray-50 border border-gray-200 text-gray-800 text-sm font-semibold rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500 p-3.5 outline-none transition-all"
                    >
                        <option value="">Select emergency type...</option>
                        {ILLNESSES.map(i => (
                            <option key={i} value={i}>{i}</option>
                        ))}
                    </select>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={loading || !hospital || !pickupLocation || !patientName || !illness}
                    className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-bold rounded-2xl shadow-[0_4px_14px_rgba(239,68,68,0.3)] hover:shadow-[0_6px_20px_rgba(239,68,68,0.4)] active:scale-[0.98] disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none transition-all text-sm flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                            Sending Request...
                        </>
                    ) : (
                        <>🚨 Request Ambulance</>
                    )}
                </button>
            </form>

            {/* Info */}
            <div className="text-center">
                <p className="text-xs text-gray-400 font-medium">
                    Your request will be sent to the nearest available ambulance driver.
                    <br/>You'll receive real-time status updates.
                </p>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            `}} />
        </div>
    );
};

export default PeopleDashboard;

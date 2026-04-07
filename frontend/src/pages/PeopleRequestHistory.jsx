import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiUrl, authHeaders } from '../services/api';
const FiClock = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>);
const FiMapPin = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>);
const FiTruck = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>);
const FiChevronDown = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>);
const FiChevronUp = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>);
const FiShield = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>);

// Note: Removed react-icons import to prevent missing dependency errors.

const PeopleRequestHistory = () => {
    const { user, token } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedId, setExpandedId] = useState(null);

    useEffect(() => {
        const fetchHistory = async () => {
            if (!token || !user?.id) {
                // If we don't have auth yet, just stop loading but don't fetch
                if (user || token) setLoading(false); 
                return;
            }
            
            const url = apiUrl(`/api/request/user/${user.id}`);
            console.log(`[Frontend] Fetching history from: ${url}`);
            
            try {
                const response = await fetch(url, {
                    headers: authHeaders(token)
                });
                if (response.ok) {
                    const data = await response.json();
                    console.log(`[Frontend] Found ${data.length} requests`);
                    setRequests(data);
                } else {
                    const errStatus = `${response.status} ${response.statusText}`;
                    console.error("Failed to fetch history:", errStatus);
                    setError(errStatus);
                }
            } catch (error) {
                console.error("Failed to fetch history:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        console.log("[Frontend] User object state:", user);
        fetchHistory();
    }, [user, token]);

    const getStatusStyle = (status) => {
        switch (status) {
            case 'COMPLETED':
                return 'bg-emerald-100 text-emerald-700';
            case 'PENDING':
                return 'bg-amber-100 text-amber-700';
            case 'ACCEPTED':
            case 'EN_ROUTE':
            case 'ONGOING':
                return 'bg-blue-100 text-blue-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusText = (status) => {
        if (status === 'COMPLETED') return 'Completed';
        if (status === 'PENDING') return 'Pending';
        if (status === 'ACCEPTED' || status === 'EN_ROUTE') return 'Ongoing';
        return status;
    };

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="mx-auto max-w-[420px] w-full min-h-screen bg-gray-50 pb-12">
            <div className="pt-6 pb-4 px-2">
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">My Requests</h1>
                <p className="text-sm font-medium text-gray-500 mt-1">Track your past emergency requests</p>
            </div>

            <div className="flex flex-col gap-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div className="w-10 h-10 rounded-full border-4 border-red-100 border-t-red-500 animate-spin"></div>
                        <p className="text-gray-400 font-bold animate-pulse">Detecting Missions...</p>
                    </div>
                ) : error ? (
                    <div className="bg-red-50 rounded-2xl p-8 text-center border border-red-100 flex flex-col items-center justify-center">
                        <span className="text-4xl mb-3 block">❌</span>
                        <h3 className="text-red-900 font-bold mb-1">Failed to load history</h3>
                        <p className="text-sm text-red-500 mb-4">{error}</p>
                        <button 
                            onClick={() => window.location.reload()}
                            className="bg-red-500 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-red-500/30"
                        >
                            Retry
                        </button>
                    </div>
                ) : requests.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100 flex flex-col items-center justify-center min-h-[200px]">
                        <span className="text-4xl mb-3 block">🚑</span>
                        <h3 className="text-gray-900 font-bold mb-1">No requests yet</h3>
                        <p className="text-sm text-gray-400">Your emergency request history will appear here.</p>
                    </div>
                ) : (
                    requests.map((req) => (
                        <div 
                            key={req._id} 
                            onClick={() => toggleExpand(req._id)}
                            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 cursor-pointer transition-all hover:shadow-md"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="font-bold text-gray-900">{req.patientName}'s Request</h3>
                                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                        <FiClock className="w-3 h-3" />
                                        {formatDate(req.createdAt)}
                                    </p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-black tracking-wide ${getStatusStyle(req.status)}`}>
                                    {getStatusText(req.status)}
                                </span>
                            </div>

                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                                    <span className="text-red-500 text-sm font-bold">H</span>
                                </div>
                                <span className="text-sm font-semibold text-gray-800 line-clamp-1 flex-1">{req.hospital}</span>
                                {expandedId === req._id ? (
                                    <FiChevronUp className="w-5 h-5 text-gray-400" />
                                ) : (
                                    <FiChevronDown className="w-5 h-5 text-gray-400" />
                                )}
                            </div>

                            {/* Expanded Details */}
                            {expandedId === req._id && (
                                <div className="mt-4 pt-4 border-t border-gray-100 border-dashed animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="grid gap-3">
                                        <div className="flex bg-gray-50 rounded-xl p-3 items-center gap-3">
                                            <FiMapPin className="text-blue-500 w-5 h-5" />
                                            <div>
                                                <p className="text-[10px] uppercase font-black tracking-wider text-gray-400">Pick-up Location</p>
                                                <p className="text-xs font-bold text-gray-800 mt-0.5">{req.pickupLocation || 'Unknown'}</p>
                                            </div>
                                        </div>

                                        <div className="flex bg-gray-50 rounded-xl p-3 items-center gap-3">
                                            <div className="flex-1">
                                                <p className="text-[10px] uppercase font-black tracking-wider text-gray-400 flex items-center gap-1">
                                                    <FiTruck className="w-3 h-3" /> Ambulance ID
                                                </p>
                                                <p className="text-xs font-bold text-gray-800 mt-0.5">{req.assignedAmbulance || 'Awaiting'}</p>
                                            </div>
                                            <div className="flex-1 border-l border-gray-200 pl-3">
                                                <p className="text-[10px] uppercase font-black tracking-wider text-gray-400 flex items-center gap-1">
                                                    <FiShield className="w-3 h-3" /> Signals Cleared
                                                </p>
                                                <p className="text-xs font-bold text-emerald-600 mt-0.5">
                                                    {req.signalsCleared || '-'}
                                                </p>
                                            </div>
                                        </div>

                                        {req.status === 'COMPLETED' && (
                                            <div className="flex gap-2">
                                                <div className="flex-1 bg-blue-50 rounded-xl p-3">
                                                    <p className="text-[10px] uppercase font-black tracking-wider text-blue-400">Time Taken</p>
                                                    <p className="text-sm font-black text-blue-700 mt-0.5">
                                                        {req.timeTaken || '14 mins'}
                                                    </p>
                                                </div>
                                                <div className="flex-1 bg-emerald-50 rounded-xl p-3">
                                                    <p className="text-[10px] uppercase font-black tracking-wider text-emerald-500">Time Saved</p>
                                                    <p className="text-sm font-black text-emerald-700 mt-0.5">
                                                        {req.timeSaved || '8 mins'}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default PeopleRequestHistory;

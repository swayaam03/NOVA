import React, { useState, useEffect } from 'react';
import TopBar from '../components/TopBar';
import { apiUrl, authHeaders } from '../services/api';
import { useAuth } from '../context/AuthContext';

const HospitalManagement = () => {
    const { token } = useAuth();
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [loadFilter, setLoadFilter] = useState('all');
    const [selectedHospital, setSelectedHospital] = useState(null);

    useEffect(() => {
        fetchHospitals();
        const interval = setInterval(fetchHospitals, 15000); // Refresh every 15s
        return () => clearInterval(interval);
    }, [token]);

    const fetchHospitals = async () => {
        try {
            const res = await fetch(apiUrl('/api/hospitals'), {
                headers: authHeaders(token)
            });
            if (res.ok) {
                const data = await res.json();
                setHospitals(data);
            }
        } catch (err) {
            console.error('Error fetching hospitals:', err);
        } finally {
            setLoading(false);
        }
    };

    // ─── Derived Stats ────────────────────────
    const totalAmbulances = hospitals.reduce((s, h) => s + h.totalAmbulances, 0);
    const totalAvailable = hospitals.reduce((s, h) => s + h.availableAmbulances, 0);
    const totalEmergencies = hospitals.reduce((s, h) => s + h.activeEmergencies, 0);
    const avgResponse = hospitals.length > 0
        ? Math.round(hospitals.reduce((s, h) => s + h.avgResponseTime, 0) / hospitals.length)
        : 0;

    // ─── Filter & Search ──────────────────────
    const filtered = hospitals
        .filter(h => loadFilter === 'all' || h.load === loadFilter)
        .filter(h => h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                     h.location.toLowerCase().includes(searchQuery.toLowerCase()));

    // ─── Load Badge Component ─────────────────
    const LoadBadge = ({ load }) => {
        const config = {
            low:    { label: 'Low Load',    bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
            medium: { label: 'Medium Load', bg: 'bg-amber-100',   text: 'text-amber-700',   dot: 'bg-amber-500' },
            high:   { label: 'High Load',   bg: 'bg-red-100',     text: 'text-red-700',     dot: 'bg-red-500' },
        };
        const c = config[load] || config.low;
        return (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black tracking-wide ${c.bg} ${c.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${c.dot} animate-pulse`}></span>
                {c.label}
            </span>
        );
    };

    // ─── Ambulance Availability Bar ───────────
    const AvailabilityBar = ({ available, total }) => {
        const pct = total > 0 ? (available / total) * 100 : 0;
        const color = pct > 60 ? 'bg-emerald-500' : pct > 30 ? 'bg-amber-500' : 'bg-red-500';
        return (
            <div className="w-full">
                <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Ambulances</span>
                    <span className="text-xs font-black text-gray-700">{available}/{total}</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-700 ease-out ${color}`}
                        style={{ width: `${pct}%` }}
                    ></div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <>
                <div className="relative z-[9999]"><TopBar /></div>
                <div className="flex-1 flex items-center justify-center min-h-[500px]">
                    <div className="w-16 h-16 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin"></div>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="relative z-[9999]"><TopBar /></div>

            <div className="flex-1 w-full flex flex-col gap-6">

                {/* ─── Summary Cards ───────────────────── */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col gap-2">
                        <div className="text-gray-500 text-sm font-bold uppercase tracking-wider">Hospitals</div>
                        <div className="text-3xl font-black text-gray-900">{hospitals.length}</div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col gap-2">
                        <div className="text-gray-500 text-sm font-bold uppercase tracking-wider">Fleet Available</div>
                        <div className="text-3xl font-black text-emerald-600">{totalAvailable}<span className="text-lg text-gray-400 font-bold">/{totalAmbulances}</span></div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col gap-2">
                        <div className="text-gray-500 text-sm font-bold uppercase tracking-wider">Active Emergencies</div>
                        <div className="text-3xl font-black text-red-600">{totalEmergencies}</div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col gap-2">
                        <div className="text-gray-500 text-sm font-bold uppercase tracking-wider">Avg Response</div>
                        <div className="text-3xl font-black text-blue-600">{avgResponse} <span className="text-lg">min</span></div>
                    </div>
                </div>

                {/* ─── Filters ─────────────────────────── */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                    {/* Search */}
                    <div className="relative w-full sm:w-72">
                        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search hospitals..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-gray-400"
                        />
                    </div>

                    {/* Load Filter Pills */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 hide-scrollbar">
                        {[
                            { key: 'all',    label: 'All' },
                            { key: 'low',    label: '🟢 Low' },
                            { key: 'medium', label: '🟡 Medium' },
                            { key: 'high',   label: '🔴 High' },
                        ].map(f => (
                            <button
                                key={f.key}
                                onClick={() => setLoadFilter(f.key)}
                                className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                                    loadFilter === f.key
                                        ? 'bg-gray-900 text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ─── Hospital Grid ───────────────────── */}
                {filtered.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
                        <div className="text-4xl mb-3">🏥</div>
                        <h3 className="text-gray-900 font-bold mb-1">No hospitals found</h3>
                        <p className="text-sm text-gray-400">Try adjusting your search or filters.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filtered.map(hospital => (
                            <div
                                key={hospital.id}
                                className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all group cursor-pointer"
                                onClick={() => setSelectedHospital(hospital)}
                            >
                                {/* Card Header */}
                                <div className="p-5 pb-4">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-xl shadow-sm flex-shrink-0">
                                                🏥
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 text-sm group-hover:text-blue-600 transition-colors">{hospital.name}</h3>
                                                <p className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-0.5">
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                    {hospital.location}
                                                </p>
                                            </div>
                                        </div>
                                        <LoadBadge load={hospital.load} />
                                    </div>

                                    {/* Ambulance Availability */}
                                    <AvailabilityBar available={hospital.availableAmbulances} total={hospital.totalAmbulances} />
                                </div>

                                {/* Stats Footer */}
                                <div className="border-t border-gray-100 px-5 py-3.5 flex items-center justify-between bg-gray-50/50">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-red-500 text-sm">🚨</span>
                                        <span className="text-xs font-bold text-gray-600">{hospital.activeEmergencies} active</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth={2} /><polyline points="12 6 12 12 16 14" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
                                        <span className="text-xs font-bold text-gray-600">~{hospital.avgResponseTime} min avg</span>
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setSelectedHospital(hospital); }}
                                        className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
                                    >
                                        View Details →
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ─── Hospital Detail Modal ───────────── */}
            {selectedHospital && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl relative animate-in fade-in zoom-in duration-200">
                        <button
                            onClick={() => setSelectedHospital(null)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Hospital Header */}
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-3xl shadow-sm">
                                🏥
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-gray-900">{selectedHospital.name}</h2>
                                <p className="text-sm text-gray-500 font-medium flex items-center gap-1 mt-0.5">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                    {selectedHospital.location}
                                </p>
                            </div>
                        </div>

                        {/* Status Badge */}
                        <div className="mb-6">
                            <LoadBadge load={selectedHospital.load} />
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                <div className="text-sm text-gray-500 font-semibold mb-1">Total Ambulances</div>
                                <div className="text-2xl font-black text-gray-900">{selectedHospital.totalAmbulances}</div>
                            </div>
                            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                                <div className="text-sm text-emerald-600 font-semibold mb-1">Available</div>
                                <div className="text-2xl font-black text-emerald-700">{selectedHospital.availableAmbulances}</div>
                            </div>
                            <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                                <div className="text-sm text-red-500 font-semibold mb-1">Active Emergencies</div>
                                <div className="text-2xl font-black text-red-700">{selectedHospital.activeEmergencies}</div>
                            </div>
                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                <div className="text-sm text-blue-500 font-semibold mb-1">Avg Response</div>
                                <div className="text-2xl font-black text-blue-700">{selectedHospital.avgResponseTime} <span className="text-sm">min</span></div>
                            </div>
                        </div>

                        {/* Availability Bar */}
                        <div className="mb-6">
                            <AvailabilityBar available={selectedHospital.availableAmbulances} total={selectedHospital.totalAmbulances} />
                        </div>

                        {/* Coordinates */}
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-6">
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Coordinates</div>
                            <div className="text-sm font-bold text-gray-700">
                                {selectedHospital.coords[0].toFixed(4)}°N, {selectedHospital.coords[1].toFixed(4)}°E
                            </div>
                        </div>

                        {/* Close Button */}
                        <div className="flex justify-end">
                            <button
                                onClick={() => setSelectedHospital(null)}
                                className="px-6 py-2.5 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default HospitalManagement;

import React from 'react';
import TopBar from '../components/TopBar';
import BottomNavigation from '../components/BottomNavigation';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const NavigationInsights = () => {
    // Mock Data for Hospital Usage
    const hospitalData = [
        { name: 'KEM Hospital', visits: 145 },
        { name: 'Sion Hospital', visits: 112 },
        { name: 'Lilavati Hospital', visits: 98 },
        { name: 'Nanavati Max', visits: 76 },
        { name: 'Cooper Hospital', visits: 64 },
    ];

    // Mock Data for Speed by Zone
    const speedData = [
        { zone: 'South Bombay', speed: 28 },
        { zone: 'Bandra-Kurla', speed: 18 },
        { zone: 'Andheri East', speed: 22 },
        { zone: 'Goregaon', speed: 35 },
        { zone: 'Navi Mumbai', speed: 45 },
    ];

    // Static Corridors
    const topCorridors = [
        { id: 1, from: 'Andheri', to: 'Bandra', avgTime: '18 min', traffic: 'High' },
        { id: 2, from: 'Dadar', to: 'Sion', avgTime: '12 min', traffic: 'Severe' },
        { id: 3, from: 'Powai', to: 'KEM', avgTime: '25 min', traffic: 'Medium' },
        { id: 4, from: 'Borivali', to: 'Cooper', avgTime: '30 min', traffic: 'Medium' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 font-sans">
            <div className="max-w-[1400px] mx-auto min-h-[calc(100vh-48px)] flex flex-col gap-6">

                {/* Header Section */}
                <div className="relative z-[9999] mb-4">
                    <TopBar />
                </div>

                <div className="flex-1 flex flex-col gap-6">

                    {/* Header Details */}
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Navigation Insights</h1>
                        <p className="text-gray-500 font-medium mt-1">Analytics on emergency routes and traffic patterns</p>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                        {/* Section 1: Most Used Hospitals */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">🏥</span> Most Used Hospitals
                            </h3>
                            <div className="flex-1 space-y-4">
                                {hospitalData.map((hospital, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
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
                            </div>
                        </div>

                        {/* Section 3: Average Speed by Zone */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">⚡</span> Average Speed by Zone
                            </h3>
                            <div className="h-full w-full min-h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={speedData} layout="vertical" margin={{ top: 0, right: 30, left: 80, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
                                        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6B7280' }} />
                                        <YAxis dataKey="zone" type="category" axisLine={false} tickLine={false} tick={{ fill: '#4B5563', fontWeight: 600 }} />
                                        <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                        <Bar dataKey="speed" radius={[0, 6, 6, 0]} barSize={24}>
                                            {speedData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.speed > 30 ? '#10B981' : entry.speed > 20 ? '#F59E0B' : '#EF4444'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Section 2: Most Congested Routes */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm xl:col-span-2">
                            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <span className="text-xl">🚦</span> Top Emergency Corridors & Congestion
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {topCorridors.map((corridor) => (
                                    <div key={corridor.id} className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex flex-col gap-3 hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-start">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Route</span>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="font-bold text-gray-900">{corridor.from}</span>
                                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                                    <span className="font-bold text-gray-900">{corridor.to}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-xl p-3 border border-gray-100 flex justify-between items-center mt-2">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-gray-500 font-medium">Avg Time</span>
                                                <span className="font-black text-gray-800">{corridor.avgTime}</span>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className="text-xs text-gray-500 font-medium">Traffic</span>
                                                <span className={`font-black ${corridor.traffic === 'Severe' ? 'text-red-600' : corridor.traffic === 'High' ? 'text-orange-500' : 'text-yellow-600'}`}>{corridor.traffic}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <BottomNavigation />
            </div>
        </div>
    );
};

export default NavigationInsights;

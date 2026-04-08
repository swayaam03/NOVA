import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';

import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import {
    fetchAnalyticsOverview,
    fetchLaneDistribution,
    fetchOverrideByRole,
    fetchTrafficTrend
} from '../services/analyticsService';

const Analytics = () => {
    const { token, role } = useAuth();
    const navigate = useNavigate();

    // State arrays
    const [overview, setOverview] = useState({
        totalOverrides: 0,
        totalEmergencies: 0,
        avgEmergencyDuration: 0,
        peakLane: "N/A",
        avgInferenceTime: 0,
        totalFramesProcessed: 0
    });
    const [laneDist, setLaneDist] = useState([]);
    const [roleDist, setRoleDist] = useState([]);
    const [trendData, setTrendData] = useState([]);
    const [loading, setLoading] = useState(true);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    useEffect(() => {
        // Enforce extra frontend constraint
        if (role !== 'Admin') {
            navigate('/dashboard');
            return;
        }

        const loadData = async () => {
            try {
                const [overviewData, laneData, roleData, trend] = await Promise.all([
                    fetchAnalyticsOverview(token),
                    fetchLaneDistribution(token),
                    fetchOverrideByRole(token),
                    fetchTrafficTrend(token)
                ]);

                setOverview(overviewData);
                setLaneDist(laneData);
                setRoleDist(roleData);
                setTrendData(trend);
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch analytics:", err);
                setLoading(false);
            }
        };

        loadData();

        // Auto-refresh data every 5 seconds
        const intervalId = setInterval(loadData, 5000);

        return () => clearInterval(intervalId);
    }, [token, role, navigate]);

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center min-h-[500px]">
                <div className="w-16 h-16 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <>

            <div className="relative z-[9999]">
                <TopBar />
            </div>

            <div className="flex-1 flex flex-col gap-6">
                {/* TOP: 6 STAT CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <StatCard title="Total Overrides" value={overview.totalOverrides} icon="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <StatCard title="Total Emergencies" value={overview.totalEmergencies} icon="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <StatCard title="Avg Emer. Duration" value={`${overview.avgEmergencyDuration}s`} icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <StatCard title="Peak Congestion Lane" value={`Lane ${overview.peakLane}`} icon="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    <StatCard title="Avg ML Inference" value={`${overview.avgInferenceTime} ms`} icon="M13 10V3L4 14h7v7l9-11h-7z" />
                    <StatCard title="Frames Processed" value={overview.totalFramesProcessed} icon="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </div>

                {/* MIDDLE: 2 CHARTS */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Bar Chart */}
                    <div className="bg-bg-secondary p-6 rounded-3xl shadow-modern border border-border-base flex flex-col backdrop-blur-sm">
                        <h3 className="text-lg font-bold text-text-primary mb-6">Historical Lane Distribution</h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={laneDist}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-base)" />
                                    <XAxis dataKey="laneId" tickFormatter={(v) => `Lane ${v}`} axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)' }} />
                                    <Tooltip cursor={{ fill: 'var(--bg-elevated)' }} contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-base)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} itemStyle={{ color: 'var(--text-primary)' }} />
                                    <Bar dataKey="count" fill="var(--text-primary)" radius={[6, 6, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Pie Chart */}
                    <div className="bg-bg-secondary p-6 rounded-3xl shadow-modern border border-border-base flex flex-col backdrop-blur-sm">
                        <h3 className="text-lg font-bold text-text-primary mb-2">Overrides by Role</h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={roleDist}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="count"
                                        nameKey="role"
                                    >
                                        {roleDist.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-base)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} itemStyle={{ color: 'var(--text-primary)' }} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ color: 'var(--text-primary)' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* BOTTOM: LINE CHART */}
                <div className="bg-bg-secondary p-6 rounded-3xl shadow-modern border border-border-base flex flex-col mb-4 backdrop-blur-sm">
                    <h3 className="text-lg font-bold text-text-primary mb-6">Traffic Load Trend</h3>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-base)" />
                                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} minTickGap={30} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)' }} />
                                <Tooltip cursor={{ stroke: 'var(--border-base)', strokeWidth: 1 }} contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-base)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} itemStyle={{ color: 'var(--text-primary)' }} />
                                <Line type="monotone" dataKey="load" stroke="var(--text-primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--text-primary)', strokeWidth: 0 }} activeDot={{ r: 6, fill: 'var(--text-primary)', strokeWidth: 0 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>
        </>
    );
};

// Sub-component for clean rendering
const StatCard = ({ title, value, icon }) => (
    <div className="bg-bg-secondary rounded-3xl p-6 shadow-modern border border-border-base flex items-center justify-between backdrop-blur-sm">
        <div>
            <p className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-1">{title}</p>
            <h4 className="text-3xl font-black text-text-primary">{value}</h4>
        </div>
        <div className="w-12 h-12 bg-bg-elevated rounded-2xl flex items-center justify-center text-text-muted">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
            </svg>
        </div>
    </div>
);

export default Analytics;

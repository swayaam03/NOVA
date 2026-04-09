import React, { useEffect, useState, useRef, useCallback } from 'react';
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
    fetchEmergencyDistribution,
    fetchTrafficTrend
} from '../services/analyticsService';

const Analytics = () => {
    const { token, role } = useAuth();
    const navigate = useNavigate();

    // ── State ──
    const [overview, setOverview] = useState({
        totalSimulations: 0,
        totalVehicles: 0,
        ambulancesDetected: 0,
        peakLane: 'N/A',
        avgInferenceTime: 0,
        totalFramesProcessed: 0
    });
    const [laneDist, setLaneDist] = useState([]);
    const [emergencyDist, setEmergencyDist] = useState({ byRuns: [], byVehicles: [] });
    const [trendData, setTrendData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [hasData, setHasData] = useState(false);

    // Track previous trend data to prevent ghost re-renders
    const prevTrendRef = useRef(null);

    const loadData = useCallback(async () => {
        try {
            const [overviewData, laneData, emergencyData, trend] = await Promise.all([
                fetchAnalyticsOverview(token),
                fetchLaneDistribution(token),
                fetchEmergencyDistribution(token),
                fetchTrafficTrend(token)
            ]);

            setOverview(overviewData);
            setLaneDist(laneData);
            setEmergencyDist(emergencyData);

            // Only update trend data if it actually changed (fix ghost line chart updates)
            const trendKey = JSON.stringify(trend);
            if (prevTrendRef.current !== trendKey) {
                setTrendData(trend);
                prevTrendRef.current = trendKey;
            }

            setHasData(overviewData.totalSimulations > 0);
        } catch (err) {
            console.error('Failed to fetch analytics:', err);
        }
    }, [token]);

    useEffect(() => {
        if (role !== 'Admin') {
            navigate('/dashboard');
            return;
        }

        const init = async () => {
            setLoading(true);
            await loadData();
            setLoading(false);
        };
        init();
        // NO setInterval — data is fetched once on mount, then on manual refresh only
    }, [role, navigate, loadData]);

    const handleRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setTimeout(() => setRefreshing(false), 600);
    };

    // ── Donut chart colors ──
    const EMERGENCY_COLOR = '#FF3B3B';
    const NORMAL_COLOR = 'var(--text-muted)';
    // Fallback hex for Recharts (doesn't resolve CSS custom properties in all contexts)
    const DONUT_COLORS = [EMERGENCY_COLOR, '#94A3B8'];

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
                {/* ── HEADER with Refresh ── */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight text-text-primary lg:text-2xl">
                            Simulation Analytics
                        </h2>
                        <p className="mt-0.5 text-sm text-text-secondary">
                            Data updates only when simulations are run from the Dashboard.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-bg-secondary px-4 py-2.5 text-sm font-semibold text-text-primary border border-border-base shadow-modern transition hover:shadow-modern-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:opacity-60"
                        aria-label="Refresh analytics data"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        {refreshing ? 'Refreshing…' : 'Refresh'}
                    </button>
                </div>

                {!hasData ? (
                    /* ── EMPTY STATE ── */
                    <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] bg-bg-secondary rounded-3xl border border-border-base shadow-modern">
                        <div className="w-20 h-20 rounded-3xl bg-bg-elevated flex items-center justify-center mb-6">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-text-primary mb-2">No Simulation Data Yet</h3>
                        <p className="text-sm text-text-secondary text-center max-w-sm">
                            Run a simulation from the <span className="font-semibold text-text-primary">Dashboard</span> to see analytics here. Data is generated from real ML detection results.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* ── TOP: 6 STAT CARDS ── */}
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            <StatCard
                                title="Total Simulations"
                                value={overview.totalSimulations}
                                icon="M4 6h16M4 10h16M4 14h16M4 18h16"
                                accent={false}
                            />
                            <StatCard
                                title="Total Vehicles"
                                value={overview.totalVehicles}
                                icon="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                                accent={false}
                            />
                            <StatCard
                                title="Ambulances Detected"
                                value={overview.ambulancesDetected}
                                icon="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                accent={overview.ambulancesDetected > 0}
                            />
                            <StatCard
                                title="Peak Congestion Lane"
                                value={overview.peakLane !== 'N/A' ? `Lane ${overview.peakLane}` : 'N/A'}
                                icon="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                                accent={false}
                            />
                            <StatCard
                                title="Avg ML Inference"
                                value={`${overview.avgInferenceTime} ms`}
                                icon="M13 10V3L4 14h7v7l9-11h-7z"
                                accent={false}
                            />
                            <StatCard
                                title="Frames Processed"
                                value={overview.totalFramesProcessed}
                                icon="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                                accent={false}
                            />
                        </div>

                        {/* ── MIDDLE: 2 CHARTS ── */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Bar Chart — Lane Distribution */}
                            <div className="bg-bg-secondary p-6 rounded-3xl shadow-modern border border-border-base flex flex-col backdrop-blur-sm">
                                <h3 className="text-lg font-bold text-text-primary mb-6">Historical Lane Distribution</h3>
                                <div className="h-64 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={laneDist}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-base)" />
                                            <XAxis dataKey="laneId" tickFormatter={(v) => `Lane ${v}`} axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)' }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)' }} />
                                            <Tooltip
                                                cursor={{ fill: 'var(--bg-elevated)' }}
                                                contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-base)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                itemStyle={{ color: 'var(--text-primary)' }}
                                            />
                                            <Bar dataKey="count" fill="var(--text-primary)" radius={[6, 6, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Donut Chart — Emergency Detection Distribution */}
                            <div className="bg-bg-secondary p-6 rounded-3xl shadow-modern border border-border-base flex flex-col backdrop-blur-sm">
                                <h3 className="text-lg font-bold text-text-primary mb-2">Emergency Detection Distribution</h3>
                                <p className="text-xs text-text-secondary mb-4">Ambulance detections vs normal simulation runs</p>
                                {emergencyDist.byRuns && emergencyDist.byRuns.some(d => d.value > 0) ? (
                                    <div className="h-64 w-full relative">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={emergencyDist.byRuns}
                                                    cx="50%"
                                                    cy="45%"
                                                    innerRadius={55}
                                                    outerRadius={85}
                                                    paddingAngle={4}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    startAngle={90}
                                                    endAngle={-270}
                                                    isAnimationActive={true}
                                                    animationBegin={0}
                                                    animationDuration={800}
                                                    animationEasing="ease-out"
                                                >
                                                    {emergencyDist.byRuns.map((entry, index) => (
                                                        <Cell
                                                            key={`cell-${index}`}
                                                            fill={DONUT_COLORS[index % DONUT_COLORS.length]}
                                                            stroke="var(--bg-secondary)"
                                                            strokeWidth={2}
                                                        />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: 'var(--bg-secondary)',
                                                        borderRadius: '12px',
                                                        border: '1px solid var(--border-base)',
                                                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                                                    }}
                                                    itemStyle={{ color: 'var(--text-primary)' }}
                                                    formatter={(value, name) => [`${value} runs`, name]}
                                                />
                                                <Legend
                                                    verticalAlign="bottom"
                                                    height={36}
                                                    iconType="circle"
                                                    formatter={(value, entry) => (
                                                        <span style={{ color: 'var(--text-primary)', fontSize: '13px', fontWeight: 500 }}>
                                                            {value}
                                                        </span>
                                                    )}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        {/* Center Label */}
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ marginBottom: '36px' }}>
                                            <div className="text-center">
                                                <p className="text-2xl font-black text-text-primary leading-none">
                                                    {emergencyDist.byRuns.reduce((acc, d) => acc + d.value, 0)}
                                                </p>
                                                <p className="text-xs text-text-muted font-medium mt-1">Total Runs</p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-64 w-full flex items-center justify-center">
                                        <p className="text-sm text-text-muted">No detection data available</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* ── BOTTOM: LINE CHART ── */}
                        <div className="bg-bg-secondary p-6 rounded-3xl shadow-modern border border-border-base flex flex-col mb-4 backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-text-primary mb-6">Traffic Load Trend</h3>
                            {trendData.length > 0 ? (
                                <div className="h-72 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={trendData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-base)" />
                                            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} minTickGap={30} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)' }} />
                                            <Tooltip
                                                cursor={{ stroke: 'var(--border-base)', strokeWidth: 1 }}
                                                contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-base)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                itemStyle={{ color: 'var(--text-primary)' }}
                                            />
                                            <Line
                                                type="monotone"
                                                dataKey="load"
                                                stroke="var(--text-primary)"
                                                strokeWidth={3}
                                                dot={{ r: 4, fill: 'var(--text-primary)', strokeWidth: 0 }}
                                                activeDot={{ r: 6, fill: 'var(--text-primary)', strokeWidth: 0 }}
                                                isAnimationActive={true}
                                                animationDuration={600}
                                                animationEasing="ease-out"
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="h-72 w-full flex items-center justify-center">
                                    <p className="text-sm text-text-muted">No trend data — run simulations to populate</p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </>
    );
};

// ── Stat Card Sub-component ──
const StatCard = ({ title, value, icon, accent = false }) => (
    <div
        className="rounded-3xl p-6 shadow-modern border flex items-center justify-between backdrop-blur-sm transition-colors"
        style={accent ? {
            backgroundColor: 'color-mix(in srgb, var(--accent-red) 8%, var(--bg-secondary))',
            borderColor: 'color-mix(in srgb, var(--accent-red) 20%, var(--border-base))'
        } : {
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-base)'
        }}
    >
        <div>
            <p className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-1">{title}</p>
            <h4 className={`text-3xl font-black leading-none ${accent ? 'text-accent-red' : 'text-text-primary'}`}>
                {value}
            </h4>
        </div>
        <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={accent ? {
                backgroundColor: 'color-mix(in srgb, var(--accent-red) 15%, var(--bg-elevated))',
                color: 'var(--accent-red)'
            } : {
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-muted)'
            }}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
            </svg>
        </div>
    </div>
);

export default Analytics;

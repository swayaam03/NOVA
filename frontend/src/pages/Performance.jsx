import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import TopBar from '../components/TopBar';
import { apiUrl, authHeaders } from '../services/api';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import {
    performanceStatSpec,
    performanceChartSpec,
    severityPieColors,
    performanceChartColors,
    pageIcons,
} from '../config/performancePage';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-bg-elevated border border-border-base p-4 rounded-2xl shadow-modern-hover ring-1 ring-black/5 z-[999] relative min-w-[200px]">
                {label && <p className="text-text-primary text-sm font-bold mb-3 tracking-tight">{label}</p>}
                <div className="flex flex-col gap-2.5">
                    {payload.map((entry, index) => (
                        <div key={index} className="flex items-center justify-between gap-6">
                            <div className="flex items-center gap-2.5">
                                <div className="w-3 h-3 rounded-md shadow-sm ring-1 ring-black/10" style={{ backgroundColor: entry.color || entry.payload.fill }} />
                                <span className="text-text-secondary text-[11px] font-black w-max uppercase tracking-widest">{entry.name}</span>
                            </div>
                            <span className="text-text-primary font-black text-sm tabular-nums">{entry.value}</span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
    return null;
};

const PanelTitle = ({ title, subtitle, Icon }) => (
    <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900/5 text-slate-700 ring-1 ring-slate-900/10">
            <Icon className="h-5 w-5" weight="duotone" aria-hidden />
        </span>
        <div>
            <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
            {subtitle ? <p className="text-sm text-text-secondary">{subtitle}</p> : null}
        </div>
    </div>
);

const Performance = () => {
    const { token } = useAuth();
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const { loading: LoadingIcon, empty: EmptyIcon } = pageIcons;

    const fetchMissions = useCallback(async () => {
        try {
            const response = await fetch(apiUrl('/api/missions'), {
                headers: authHeaders(token),
            });
            if (response.ok) {
                const data = await response.json();
                setMissions(data);
            }
        } catch (error) {
            console.error('Error fetching missions for Performance page', error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchMissions();
        const intervalId = setInterval(fetchMissions, 10000);
        return () => clearInterval(intervalId);
    }, [fetchMissions]);

    const analytics = useMemo(() => {
        const totalMissions = missions.length;
        const totalTimeSavedMins = missions.reduce((sum, m) => sum + (m.timeSaved || 0), 0);
        const totalTimeSavedStr = `${Math.floor(totalTimeSavedMins / 60)}h ${totalTimeSavedMins % 60}m`;
        const avgResponseTime =
            totalMissions > 0
                ? (missions.reduce((sum, m) => sum + (m.timeTaken || 0), 0) / totalMissions).toFixed(1)
                : '0';
        const signalsCleared = missions.reduce((sum, m) => sum + (m.signalsCleared || 0), 0);

        const missionsByDayMap = {};
        missions.forEach((m) => {
            if (!m.date) return;
            const d = new Date(m.date);
            const dateStr = `${d.getDate()}/${d.getMonth() + 1}`;
            missionsByDayMap[dateStr] = (missionsByDayMap[dateStr] || 0) + 1;
        });
        const missionsPerDayData = Object.keys(missionsByDayMap).map((k) => ({
            date: k,
            count: missionsByDayMap[k],
        }));

        const etaDataRaw = missions.filter((m) => m.normalETA && m.optimizedETA).slice(-10);
        const etaReductionData = etaDataRaw.map((m, i) => ({
            name: `Mission ${i + 1}`,
            normal: m.normalETA,
            optimized: m.optimizedETA,
            saved: m.timeSaved || m.normalETA - m.optimizedETA,
        }));

        let low = 0;
        let med = 0;
        let high = 0;
        missions.forEach((m) => {
            const ratio = m.timeTaken > 0 ? (m.signalsCleared || 0) / m.timeTaken : 0;
            if (ratio > 0.8) high++;
            else if (ratio > 0.4) med++;
            else low++;
        });
        const severityData = [
            { name: 'Low congestion', value: low },
            { name: 'Medium congestion', value: med },
            { name: 'High congestion', value: high },
        ];

        return {
            totalMissions,
            totalTimeSavedStr,
            avgResponseTime,
            signalsCleared,
            missionsPerDayData,
            etaReductionData,
            severityData,
        };
    }, [missions]);

    const {
        totalMissions,
        totalTimeSavedStr,
        avgResponseTime,
        signalsCleared,
        missionsPerDayData,
        etaReductionData,
        severityData,
    } = analytics;

    const summary = {
        totalMissions,
        totalTimeSavedStr,
        avgResponseTime,
        signalsCleared,
    };

    if (loading) {
        return (
            <>
                <div className="relative z-[9999]">
                    <TopBar />
                </div>
                <div className="flex min-h-[min(70dvh,560px)] flex-1 items-center justify-center">
                    <LoadingIcon className="h-14 w-14 motion-safe:animate-spin text-slate-700" weight="bold" aria-hidden />
                    <span className="sr-only">Loading performance</span>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="relative z-[9999] mb-2">
                <TopBar />
            </div>

            <div className="flex flex-1 flex-col gap-8">
                <header className="border-b border-border-base pb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary">System performance</h1>
                    <p className="mt-1 max-w-2xl text-base leading-relaxed text-text-secondary">
                        Impact of the green corridor system on missions, time saved, and congestion exposure.
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {performanceStatSpec.map(
                        ({ id, title, sublabel, Icon, iconWrap, valueKey, format, suffix, valueClass }) => {
                            const raw = summary[valueKey];
                            const display =
                                format === 'text' ? raw : suffix ? `${raw}${suffix}` : raw;
                            return (
                                <div
                                    key={id}
                                    className="group flex items-center gap-4 rounded-2xl border border-border-base bg-bg-secondary p-5 shadow-sm ring-1 ring-slate-900/4 transition duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:shadow-md"
                                >
                                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconWrap}`}>
                                        <Icon className="h-6 w-6" weight="duotone" aria-hidden />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">{title}</p>
                                        <p className={`mt-0.5 text-2xl font-semibold tabular-nums tracking-tight ${valueClass}`}>
                                            {display}
                                        </p>
                                        <p className="mt-0.5 text-xs text-text-secondary">{sublabel}</p>
                                    </div>
                                </div>
                            );
                        }
                    )}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                        <PanelTitle
                            title={performanceChartSpec.missionsPerDay.title}
                            subtitle={performanceChartSpec.missionsPerDay.subtitle}
                            Icon={performanceChartSpec.missionsPerDay.Icon}
                        />
                        <div className="h-64 w-full" role="img" aria-label="Line chart of missions per day">
                            {missionsPerDayData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={missionsPerDayData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--text-muted)" strokeOpacity={0.2} />
                                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontWeight: 600, fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12, fontWeight: 500 }} dx={-10} />
                                        <Tooltip cursor={{ stroke: 'var(--text-muted)', strokeWidth: 1, strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                                        <Line
                                            type="monotone"
                                            dataKey="count"
                                            stroke={performanceChartColors.lineMissions}
                                            strokeWidth={4}
                                            activeDot={{ r: 7, strokeWidth: 0 }}
                                            dot={{ r: 4, strokeWidth: 0, fill: performanceChartColors.lineMissions }}
                                            name="Missions"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                                    <EmptyIcon className="h-10 w-10 text-text-muted" weight="duotone" aria-hidden />
                                    <p className="text-sm font-medium text-text-secondary">Insufficient data</p>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                        <PanelTitle
                            title={performanceChartSpec.severity.title}
                            subtitle={performanceChartSpec.severity.subtitle}
                            Icon={performanceChartSpec.severity.Icon}
                        />
                        <div className="h-64 w-full" role="img" aria-label="Pie chart of congestion severity mix">
                            {totalMissions > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={severityData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={56}
                                            outerRadius={88}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {severityData.map((entry, index) => (
                                                <Cell key={`sev-${entry.name}`} fill={severityPieColors[index % severityPieColors.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend
                                            verticalAlign="bottom"
                                            height={36}
                                            iconType="circle"
                                            wrapperStyle={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-2">
                                    <EmptyIcon className="h-10 w-10 text-text-muted" weight="duotone" aria-hidden />
                                    <p className="text-sm font-medium text-text-secondary">Insufficient data</p>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4 lg:col-span-2">
                        <PanelTitle
                            title={performanceChartSpec.eta.title}
                            subtitle={performanceChartSpec.eta.subtitle}
                            Icon={performanceChartSpec.eta.Icon}
                        />
                        <div className="h-72 w-full" role="img" aria-label="Grouped bar chart of ETA normal, optimized, and saved">
                            {etaReductionData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={etaReductionData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--text-muted)" strokeOpacity={0.2} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12, fontWeight: 600 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12, fontWeight: 500 }} dx={-10} />
                                        <Tooltip cursor={{ fill: 'var(--text-muted)', opacity: 0.1 }} content={<CustomTooltip />} />
                                        <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: 24, fontWeight: 600, color: 'var(--text-primary)' }} />
                                        <Bar
                                            dataKey="normal"
                                            name="Pre-NOVA ETA"
                                            fill={performanceChartColors.barNormal}
                                            radius={[6, 6, 0, 0]}
                                            barSize={16}
                                        />
                                        <Bar
                                            dataKey="optimized"
                                            name="Optimized ETA"
                                            fill={performanceChartColors.barOptimized}
                                            radius={[6, 6, 0, 0]}
                                            barSize={16}
                                        />
                                        <Bar
                                            dataKey="saved"
                                            name="Time saved"
                                            fill={performanceChartColors.barSaved}
                                            radius={[6, 6, 0, 0]}
                                            barSize={16}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-2">
                                    <EmptyIcon className="h-10 w-10 text-text-muted" weight="duotone" aria-hidden />
                                    <p className="text-sm font-medium text-text-secondary">Insufficient ETA data</p>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
};

export default Performance;

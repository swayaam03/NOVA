import React, { useState, useEffect, useCallback, useMemo } from 'react';
import TopBar from '../components/TopBar';
import { apiUrl, authHeaders } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import {
    missionSummaryStatSpec,
    missionFilterSpec,
    missionChartSpec,
    missionModalFieldSpec,
    pageIcons,
} from '../config/missionHistoryPage';
import { Clock } from '@phosphor-icons/react';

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

const statusBadgeClass = (status) => {
    const s = (status || 'Completed').toLowerCase();
    if (s === 'completed') return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
    return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
};

const MissionDetailModal = ({ mission, onClose }) => {
    const { close: CloseIcon } = pageIcons;

    useEffect(() => {
        if (!mission) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [mission, onClose]);

    if (!mission) return null;

    return (
        <div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
            role="presentation"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="mission-modal-title"
                className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border-base bg-bg-secondary p-8 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close mission details"
                    className="absolute right-4 top-4 rounded-lg p-2 text-text-muted transition hover:bg-white/10 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                    <CloseIcon className="h-6 w-6" aria-hidden />
                </button>
                <div className="mb-6 pr-10">
                    <h2 id="mission-modal-title" className="text-2xl font-semibold text-text-primary">
                        Mission #{mission.missionId}
                    </h2>
                    <span
                        className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-semibold ${statusBadgeClass(mission.status)}`}
                    >
                        {mission.status || 'Completed'}
                    </span>
                </div>

                <div className="space-y-4">
                    <div className="flex flex-col gap-3 rounded-xl border border-border-base bg-bg-elevated p-4">
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                            <span className="font-semibold text-text-primary">From:</span>
                            <span>{mission.source}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                            <span className="font-semibold text-text-primary">To:</span>
                            <span>{mission.destination}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {missionModalFieldSpec.map(({ label, valueKey, suffix, Icon: FieldIcon, valueClass }) => (
                            <div key={valueKey} className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                    <FieldIcon className="h-3.5 w-3.5 text-text-muted" aria-hidden />
                                    {label}
                                </div>
                                <div className={`text-lg font-semibold tabular-nums text-text-primary ${valueClass || ''}`}>
                                    {mission[valueKey]}
                                    {suffix || ''}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-sky-500/20 bg-sky-500/10 p-4">
                        <span className="flex items-center gap-2 font-semibold text-sky-500">
                            <Clock className="h-5 w-5 text-sky-500" weight="duotone" aria-hidden />
                            Total time saved
                        </span>
                        <span className="text-xl font-semibold tabular-nums text-sky-500">{mission.timeSaved} min</span>
                    </div>
                </div>

                <div className="mt-8 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-[48px] rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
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

    const { loading: LoadingIcon, empty: EmptyIcon, route: RouteIcon, trend: TrendIcon } = pageIcons;

    const fetchMissions = useCallback(async () => {
        try {
            const response = await fetch(apiUrl('/api/missions'), {
                headers: authHeaders(token),
            });
            if (response.ok) {
                const data = await response.json();
                setMissions(data);
            } else {
                setMissions([]);
            }
        } catch (error) {
            console.error('Error fetching missions:', error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchMissions();
        const interval = setInterval(fetchMissions, 10000);
        return () => clearInterval(interval);
    }, [fetchMissions]);

    const filteredMissions = useMemo(() => {
        const nowMs = Date.now();
        return missions.filter((m) => {
            if (filterBy === 'all') return true;
            const missionDate = new Date(m.date);
            const diffHours = (nowMs - missionDate.getTime()) / (1000 * 60 * 60);
            if (filterBy === '24h') return diffHours <= 24;
            if (filterBy === '7d') return diffHours <= 24 * 7;
            if (filterBy === '30d') return diffHours <= 24 * 30;
            return true;
        });
    }, [missions, filterBy]);

    const sortedMissions = useMemo(() => {
        return [...filteredMissions].sort((a, b) => {
            if (sortBy === 'latest') return new Date(b.date) - new Date(a.date);
            if (sortBy === 'timeSaved') return (b.timeSaved || 0) - (a.timeSaved || 0);
            if (sortBy === 'longestRoute') return (b.distance || 0) - (a.distance || 0);
            return 0;
        });
    }, [filteredMissions, sortBy]);

    const summary = useMemo(() => {
        const totalMissions = missions.length;
        const totalTimeSavedMins = missions.reduce((acc, m) => acc + (m.timeSaved || 0), 0);
        const totalTimeSavedStr = `${Math.floor(totalTimeSavedMins / 60)}h ${totalTimeSavedMins % 60}m`;
        const avgSignals =
            totalMissions > 0 ? Math.round(missions.reduce((acc, m) => acc + (m.signalsCleared || 0), 0) / totalMissions) : 0;
        const validTimes = missions.map((m) => m.timeTaken).filter((t) => typeof t === 'number' && t > 0);
        const fastestResponse = validTimes.length ? Math.min(...validTimes) : 0;

        const missionsPerDayObj = {};
        [...missions].reverse().forEach((m) => {
            const dateStr = new Date(m.date).toLocaleDateString('en-US', { weekday: 'short' });
            missionsPerDayObj[dateStr] = (missionsPerDayObj[dateStr] || 0) + 1;
        });
        const missionsPerDayData = Object.keys(missionsPerDayObj)
            .map((key) => ({ day: key, count: missionsPerDayObj[key] }))
            .slice(-7);

        const timeSavedData = [...missions]
            .slice(0, 5)
            .reverse()
            .map((m) => ({
                name: `#${m.missionId}`,
                timeSaved: m.timeSaved || 0,
            }));

        return {
            totalMissions,
            totalTimeSavedStr,
            avgSignals,
            fastestResponse,
            missionsPerDayData,
            timeSavedData,
        };
    }, [missions]);

    if (loading) {
        return (
            <>
                <div className="relative z-[9999]">
                    <TopBar />
                </div>
                <div className="flex min-h-[min(70dvh,560px)] flex-1 items-center justify-center">
                    <LoadingIcon className="h-14 w-14 motion-safe:animate-spin text-slate-700" weight="bold" aria-hidden />
                    <span className="sr-only">Loading mission history</span>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="relative z-[9999]">
                <TopBar />
            </div>

            <div className="flex w-full flex-1 flex-col gap-8">
                <header className="border-b border-border-base pb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Mission history</h1>
                    <p className="mt-1 max-w-2xl text-base leading-relaxed text-text-secondary">
                        Review completed routes, time saved, and signal performance across missions.
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {missionSummaryStatSpec.map(({ id, label, sublabel, Icon, iconWrap, valueKey, format, suffix }) => {
                        const raw = summary[valueKey];
                        const display = format === 'text' ? raw : suffix ? `${raw}${suffix}` : raw;
                        return (
                            <div
                                key={id}
                                className="group flex items-center gap-4 rounded-2xl border border-border-base bg-bg-secondary p-5 shadow-sm ring-1 ring-slate-900/4 transition duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:shadow-md"
                            >
                                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconWrap}`}>
                                    <Icon className="h-6 w-6" weight="duotone" aria-hidden />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">{label}</p>
                                    <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight text-text-primary">{display}</p>
                                    <p className="mt-0.5 text-xs text-text-secondary">{sublabel}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                        <PanelTitle
                            title={missionChartSpec.overTime.title}
                            subtitle={missionChartSpec.overTime.subtitle}
                            Icon={missionChartSpec.overTime.Icon}
                        />
                        <div className="h-64 w-full" role="img" aria-label="Bar chart of missions by weekday label">
                            {summary.missionsPerDayData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={summary.missionsPerDayData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-base)" />
                                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)' }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)' }} />
                                        <Tooltip
                                            cursor={{ fill: 'var(--bg-elevated)' }}
                                            contentStyle={{
                                                backgroundColor: 'var(--bg-secondary)',
                                                borderRadius: 12,
                                                border: '1px solid var(--border-base)',
                                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                            }}
                                            itemStyle={{ color: 'var(--text-primary)' }}
                                        />
                                        <Bar dataKey="count" fill="var(--text-primary)" radius={[6, 6, 0, 0]} maxBarSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-2">
                                    <EmptyIcon className="h-10 w-10 text-text-muted" weight="duotone" aria-hidden />
                                    <p className="text-sm font-medium text-text-secondary">Not enough data</p>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                        <PanelTitle
                            title={missionChartSpec.timeSaved.title}
                            subtitle={missionChartSpec.timeSaved.subtitle}
                            Icon={missionChartSpec.timeSaved.Icon}
                        />
                        <div className="h-64 w-full" role="img" aria-label="Bar chart of minutes saved per mission">
                            {summary.timeSavedData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={summary.timeSavedData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-base)" />
                                        <XAxis 
                                            dataKey="name" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: 'var(--text-muted)', fontSize: 11 }} 
                                            tickFormatter={(val) => val && val.length > 8 ? val.slice(0, 8) + '...' : val}
                                            interval={0}
                                            angle={-30}
                                            textAnchor="end"
                                            height={60}
                                        />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)' }} />
                                        <Tooltip
                                            cursor={{ fill: 'var(--bg-elevated)' }}
                                            contentStyle={{
                                                backgroundColor: 'var(--bg-secondary)',
                                                borderRadius: 12,
                                                border: '1px solid var(--border-base)',
                                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                            }}
                                            itemStyle={{ color: 'var(--text-primary)' }}
                                        />
                                        <Bar dataKey="timeSaved" radius={[6, 6, 0, 0]} maxBarSize={40}>
                                            {summary.timeSavedData.map((entry, index) => (
                                                <Cell
                                                    key={`ts-${index}`}
                                                    fill={entry.timeSaved > 5 ? '#10b981' : '#34d399'}
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-2">
                                    <EmptyIcon className="h-10 w-10 text-text-muted" weight="duotone" aria-hidden />
                                    <p className="text-sm font-medium text-text-secondary">Not enough data</p>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                <section className="flex flex-col overflow-hidden rounded-2xl border border-border-base bg-bg-secondary shadow-sm ring-1 ring-slate-900/4">
                    <div className="flex flex-col gap-4 border-b border-border-base p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div
                            className="flex w-full items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:w-auto sm:pb-0 [&::-webkit-scrollbar]:hidden"
                            role="group"
                            aria-label="Time range filter"
                        >
                            {missionFilterSpec.map(({ key, label }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setFilterBy(key)}
                                    aria-pressed={filterBy === key}
                                    className={`min-h-[44px] shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
                                        filterBy === key
                                            ? 'bg-text-primary text-bg-primary'
                                            : 'bg-bg-elevated text-text-secondary hover:bg-white/10'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <label htmlFor="mission-sort" className="sr-only">
                            Sort missions
                        </label>
                        <select
                            id="mission-sort"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="min-h-[48px] w-full cursor-pointer rounded-xl border border-border-base bg-bg-elevated p-3 text-sm font-medium text-text-primary outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 sm:w-auto"
                        >
                            <option value="latest">Sort by latest</option>
                            <option value="timeSaved">Highest time saved</option>
                            <option value="longestRoute">Longest route</option>
                        </select>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm text-text-secondary">
                            <thead className="border-b border-border-base bg-bg-elevated/80 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                <tr>
                                    <th scope="col" className="px-6 py-4">
                                        Mission
                                    </th>
                                    <th scope="col" className="px-6 py-4">
                                        Distance
                                    </th>
                                    <th scope="col" className="px-6 py-4">
                                        Time taken
                                    </th>
                                    <th scope="col" className="px-6 py-4">
                                        Signals cleared
                                    </th>
                                    <th scope="col" className="px-6 py-4">
                                        Time saved
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedMissions.map((mission) => (
                                    <tr
                                        key={mission._id || mission.missionId}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => setSelectedMission(mission)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                setSelectedMission(mission);
                                            }
                                        }}
                                        className="cursor-pointer border-b border-border-base transition-colors hover:bg-bg-elevated/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <span className="font-semibold text-text-primary">#{mission.missionId}</span>
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary">
                                                    {mission.source}
                                                    <RouteIcon className="h-3 w-3 shrink-0 text-text-muted" aria-hidden />
                                                    {mission.destination}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-medium tabular-nums text-text-secondary">{mission.distance} km</td>
                                        <td className="px-6 py-4 font-semibold tabular-nums text-text-primary">{mission.timeTaken} min</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex rounded-full bg-sky-500/10 border border-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-500 ring-1 ring-sky-500/10">
                                                {mission.signalsCleared}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {mission.timeSaved > 0 ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-500 ring-1 ring-emerald-500/10">
                                                    <TrendIcon className="h-3.5 w-3.5" aria-hidden />
                                                    {mission.timeSaved} min
                                                </span>
                                            ) : (
                                                <span className="font-medium text-text-muted">No data</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {sortedMissions.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-14 text-center">
                                            <div className="flex flex-col items-center gap-2">
                                                <EmptyIcon className="h-12 w-12 text-slate-300" weight="duotone" aria-hidden />
                                                <p className="text-sm font-medium text-text-secondary">No missions for this filter.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : null}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            <MissionDetailModal mission={selectedMission} onClose={() => setSelectedMission(null)} />
        </>
    );
};

export default MissionHistory;

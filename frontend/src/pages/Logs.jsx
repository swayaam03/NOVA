import React, { useState, useEffect, useCallback } from 'react';
import TopBar from '../components/TopBar';
import { useAuth } from '../context/AuthContext';
import { getMissions } from '../services/missionService';
import socket from '../services/socket';
import {
    logsPageCopy,
    logsPageIcons,
    logsStatusFilters,
    logsSummaryCards,
    logsToastUi,
} from '../config/logsPage';

const Toast = ({ message, type, onClose }) => {
    const ui = logsToastUi[type] || logsToastUi.completed;
    const Icon = logsPageIcons[ui.iconKey];
    const CloseIcon = logsPageIcons.x;

    useEffect(() => {
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div
            role="status"
            className={`fixed right-6 top-6 z-[10000] flex animate-[toastSlideIn_0.35s_ease-out] items-center gap-3 rounded-2xl border px-5 py-3.5 shadow-[0_10px_40px_rgba(15,23,42,0.12)] backdrop-blur-md ${ui.panelClass}`}
        >
            {Icon && <Icon className={`h-6 w-6 shrink-0 ${ui.iconClass}`} weight="duotone" aria-hidden />}
            <span className="text-sm font-bold">{message}</span>
            <button
                type="button"
                onClick={onClose}
                className="ml-1 rounded-lg p-1 text-current opacity-50 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2"
                aria-label="Dismiss notification"
            >
                <CloseIcon className="h-4 w-4" weight="bold" aria-hidden />
            </button>
        </div>
    );
};

const Logs = () => {
    const { token } = useAuth();
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [toast, setToast] = useState(null);
    const [selectedMission, setSelectedMission] = useState(null);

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

    useEffect(() => {
        const handleMissionStarted = (mission) => {
            setMissions((prev) => [mission, ...prev]);
            setToast({
                message: `Mission ${mission.missionId} started — ${mission.source} → ${mission.destination}`,
                type: 'started',
            });
        };

        const handleMissionCompleted = (mission) => {
            setMissions((prev) => prev.map((m) => (m.missionId === mission.missionId ? mission : m)));
            setToast({
                message: `Mission ${mission.missionId} completed — ${mission.timeSaved || 0} min saved`,
                type: 'completed',
            });
        };

        socket.on('mission:started', handleMissionStarted);
        socket.on('mission:completed', handleMissionCompleted);

        return () => {
            socket.off('mission:started', handleMissionStarted);
            socket.off('mission:completed', handleMissionCompleted);
        };
    }, []);

    const totalTrips = missions.length;
    const activeTrips = missions.filter((m) => m.status === 'In Progress').length;
    const completedTrips = missions.filter((m) => m.status === 'Completed').length;
    const totalTimeSaved = missions.reduce((acc, m) => acc + (m.timeSaved || 0), 0);
    const avgSignals =
        totalTrips > 0 ? Math.round(missions.reduce((acc, m) => acc + (m.signalsCleared || 0), 0) / totalTrips) : 0;

    const filteredMissions = missions
        .filter((m) => {
            if (statusFilter === 'ongoing') return m.status === 'In Progress';
            if (statusFilter === 'completed') return m.status === 'Completed';
            return true;
        })
        .filter((m) => {
            if (!searchQuery.trim()) return true;
            const q = searchQuery.toLowerCase();
            return (
                (m.ambulanceId || '').toLowerCase().includes(q) ||
                (m.missionId || '').toLowerCase().includes(q) ||
                (m.source || '').toLowerCase().includes(q) ||
                (m.destination || '').toLowerCase().includes(q)
            );
        });

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return (
            d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
            ', ' +
            d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        );
    };

    const formatTimeSaved = (mins) => {
        if (!mins || mins === 0) return '—';
        if (mins >= 60) return `${Math.floor(mins / 60)}h ${mins % 60}m`;
        return `${mins} min`;
    };

    const summaryValues = {
        total: totalTrips,
        active: activeTrips,
        timeSaved: formatTimeSaved(totalTimeSaved),
        avgSignals,
    };

    const openMission = (mission) => setSelectedMission(mission);

    const onRowKeyDown = (e, mission) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openMission(mission);
        }
    };

    const XIcon = logsPageIcons.x;
    const SearchIcon = logsPageIcons.magnifyingGlass;
    const RefreshIcon = logsPageIcons.arrowsClockwise;
    const ClipboardIcon = logsPageIcons.clipboardText;
    const LiveIcon = logsPageIcons.broadcast;
    const PlugsIcon = logsPageIcons.plugs;
    const AmbulanceIcon = logsPageIcons.ambulance;
    const ArrowRightIcon = logsPageIcons.arrowRight;
    const CheckCircleIcon = logsPageIcons.checkCircle;
    const TrendUpIcon = logsPageIcons.trendUp;
    const SpinnerIcon = logsPageIcons.circleNotch;
    const TimerIcon = logsPageIcons.timer;
    const RotatingIcon = logsPageIcons.arrowsClockwise;

    if (loading) {
        return (
            <>
                <TopBar />
                <div className="flex min-h-[500px] flex-1 items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <SpinnerIcon
                            className="h-14 w-14 shrink-0 text-sky-600 motion-safe:animate-spin"
                            weight="duotone"
                            aria-hidden
                        />
                        <span className="text-sm font-bold uppercase tracking-widest text-text-muted">
                            {logsPageCopy.loadingLabel}
                        </span>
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

            <main className="flex w-full flex-1 flex-col gap-6" id="trip-logs-main">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="flex items-center gap-3 text-2xl font-black tracking-tight text-text-primary">
                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
                                <ClipboardIcon className="h-6 w-6" weight="duotone" aria-hidden />
                            </span>
                            <span className="flex items-center gap-2">
                                {logsPageCopy.title}
                                <span className="relative flex h-2.5 w-2.5" aria-hidden>
                                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping motion-reduce:animate-none" />
                                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                                </span>
                            </span>
                        </h1>
                        <p className="mt-1 text-sm font-medium text-text-secondary">{logsPageCopy.subtitle}</p>
                    </div>
                    <button
                        type="button"
                        onClick={fetchMissions}
                        className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 active:scale-[0.97] motion-reduce:transition-none"
                    >
                        <RefreshIcon className="h-4 w-4" weight="duotone" aria-hidden />
                        {logsPageCopy.refresh}
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {logsSummaryCards.map((card) => {
                        const CardIcon = logsPageIcons[card.iconKey];
                        const val = summaryValues[card.metric];
                        return (
                            <div
                                key={card.metric}
                                className="flex flex-col gap-1.5 rounded-2xl border border-border-base bg-bg-secondary p-5 shadow-sm transition-shadow hover:shadow-md motion-reduce:transition-none"
                            >
                                <div className="flex items-center gap-2">
                                    <div
                                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tileClass}`}
                                    >
                                        {CardIcon && <CardIcon className="h-5 w-5" weight="duotone" aria-hidden />}
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                                        {card.label}
                                    </span>
                                </div>
                                <span className={`ml-11 text-3xl font-black tabular-nums ${card.valueClass}`}>{val}</span>
                            </div>
                        );
                    })}
                </div>

                <div className="overflow-hidden rounded-2xl border border-border-base bg-bg-secondary shadow-sm">
                    <div className="flex flex-col items-start justify-between gap-4 border-b border-border-base p-5 sm:flex-row sm:items-center">
                        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
                            {logsStatusFilters.map((f) => {
                                const count =
                                    f.key === 'all'
                                        ? totalTrips
                                        : f.key === 'ongoing'
                                          ? activeTrips
                                          : completedTrips;
                                const active = statusFilter === f.key;
                                return (
                                    <button
                                        key={f.key}
                                        type="button"
                                        onClick={() => setStatusFilter(f.key)}
                                        aria-pressed={active}
                                        className={`rounded-full px-4 py-2 text-sm font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${
                                            active
                                                ? 'bg-slate-900 text-white shadow-sm'
                                                : 'border border-border-base bg-bg-elevated text-text-secondary hover:bg-bg-elevated'
                                        }`}
                                    >
                                        {f.label}
                                        <span
                                            className={`ml-1.5 text-xs tabular-nums ${active ? 'text-slate-300' : 'text-text-muted'}`}
                                        >
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative w-full sm:w-80">
                            <label htmlFor="trip-logs-search" className="sr-only">
                                Search trips
                            </label>
                            <SearchIcon
                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                                weight="duotone"
                                aria-hidden
                            />
                            <input
                                id="trip-logs-search"
                                type="search"
                                autoComplete="off"
                                placeholder={logsPageCopy.searchPlaceholder}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl border border-border-base bg-bg-secondary py-2.5 pl-10 pr-10 text-sm font-medium text-text-primary outline-none transition-all placeholder:text-text-muted focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-text-muted transition-colors hover:text-text-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                                    aria-label="Clear search"
                                >
                                    <XIcon className="h-4 w-4" weight="bold" aria-hidden />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm" id="trip-logs-table">
                            <thead className="border-b border-border-base bg-bg-elevated/90 text-xs font-bold uppercase tracking-wider text-text-secondary">
                                <tr>
                                    {logsPageCopy.tableHeaders.map((h) => (
                                        <th key={h.id} scope="col" className="px-6 py-4">
                                            {h.label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredMissions.map((mission) => (
                                    <tr
                                        key={mission._id || mission.missionId}
                                        tabIndex={0}
                                        aria-label={`Trip ${mission.missionId}, ${mission.ambulanceId || 'ambulance'}. Press Enter to open details.`}
                                        className="group cursor-pointer border-b border-border-base transition-colors hover:bg-bg-elevated/90 focus:outline-none focus-visible:bg-bg-elevated focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                                        onClick={() => openMission(mission)}
                                        onKeyDown={(e) => onRowKeyDown(e, mission)}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <div
                                                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                                                        mission.status === 'In Progress'
                                                            ? 'bg-amber-500/20 text-amber-500'
                                                            : 'bg-emerald-500/20 text-emerald-500'
                                                    }`}
                                                >
                                                    <AmbulanceIcon className="h-4 w-4" weight="duotone" aria-hidden />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-black text-text-primary transition-colors group-hover:text-sky-600">
                                                        {mission.ambulanceId || 'AMB-001'}
                                                    </span>
                                                    <span className="text-[11px] font-semibold text-text-muted">
                                                        #{mission.missionId}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                                <span className="max-w-[120px] truncate">{mission.source}</span>
                                                <ArrowRightIcon
                                                    className="h-4 w-4 shrink-0 text-text-muted"
                                                    weight="bold"
                                                    aria-hidden
                                                />
                                                <span className="max-w-[120px] truncate">{mission.destination}</span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            {mission.status === 'In Progress' ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-black text-amber-500">
                                                    <LiveIcon className="h-3.5 w-3.5" weight="fill" aria-hidden />
                                                    <span className="relative flex h-2 w-2" aria-hidden>
                                                        <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75 motion-safe:animate-ping motion-reduce:animate-none" />
                                                        <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                                                    </span>
                                                    Ongoing
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-black text-emerald-500">
                                                    <CheckCircleIcon className="h-3.5 w-3.5" weight="fill" aria-hidden />
                                                    Completed
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4 font-bold text-text-primary">
                                            {mission.timeTaken ? `${mission.timeTaken} min` : '—'}
                                        </td>

                                        <td className="px-6 py-4">
                                            {mission.timeSaved > 0 ? (
                                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-black text-emerald-500">
                                                    <TrendUpIcon className="h-3.5 w-3.5" weight="duotone" aria-hidden />
                                                    {mission.timeSaved} min
                                                </span>
                                            ) : (
                                                <span className="font-medium text-text-muted">—</span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-xs font-black text-sky-500 tabular-nums">
                                                {mission.signalsCleared || 0}
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-text-secondary">
                                            {formatDate(mission.startTime || mission.date)}
                                        </td>
                                    </tr>
                                ))}

                                {filteredMissions.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-16 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-bg-elevated ring-1 ring-slate-100">
                                                    <ClipboardIcon className="h-8 w-8 text-slate-300" weight="duotone" aria-hidden />
                                                </div>
                                                <div className="text-sm font-bold text-text-muted">
                                                    {searchQuery
                                                        ? `No trips matching “${searchQuery}”`
                                                        : statusFilter !== 'all'
                                                          ? `No ${statusFilter} trips found`
                                                          : 'No emergency trips recorded yet'}
                                                </div>
                                                <p className="max-w-sm text-xs font-medium text-text-muted">
                                                    {logsPageCopy.emptyHint}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {filteredMissions.length > 0 && (
                        <div className="flex items-center justify-between border-t border-border-base bg-bg-elevated/60 px-6 py-3">
                            <span className="text-xs font-bold text-text-muted">
                                {logsPageCopy.footerShowing(filteredMissions.length, totalTrips)}
                            </span>
                            <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                                <PlugsIcon className="h-3.5 w-3.5 text-emerald-600" weight="duotone" aria-hidden />
                                <span className="relative flex h-2 w-2" aria-hidden>
                                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping motion-reduce:animate-none" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                                </span>
                                {logsPageCopy.footerLive}
                            </span>
                        </div>
                    )}
                </div>
            </main>

            {selectedMission && (
                <div
                    className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
                    role="presentation"
                    onClick={() => setSelectedMission(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="trip-log-dialog-title"
                        className="relative w-full max-w-lg animate-[modalPop_0.25s_ease-out] rounded-3xl border border-border-base bg-bg-secondary p-8 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedMission(null)}
                            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-bg-elevated text-text-secondary transition-all hover:bg-white/10 hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                            aria-label="Close details"
                        >
                            <XIcon className="h-4 w-4" weight="bold" aria-hidden />
                        </button>

                        <div className="mb-6">
                            <div className="mb-2 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white ring-1 ring-slate-800">
                                    <AmbulanceIcon className="h-6 w-6" weight="duotone" aria-hidden />
                                </div>
                                <div>
                                    <h2 id="trip-log-dialog-title" className="text-xl font-black text-text-primary">
                                        {selectedMission.ambulanceId || 'AMB-001'}
                                    </h2>
                                    <span className="text-xs font-bold text-text-muted">#{selectedMission.missionId}</span>
                                </div>
                            </div>
                            <span
                                className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black ${
                                    selectedMission.status === 'Completed'
                                        ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                                        : 'border border-amber-500/30 bg-amber-500/10 text-amber-500'
                                }`}
                            >
                                {selectedMission.status === 'Completed' ? (
                                    <CheckCircleIcon className="h-3.5 w-3.5" weight="fill" aria-hidden />
                                ) : (
                                    <RotatingIcon className="h-3.5 w-3.5 motion-safe:animate-spin" weight="duotone" aria-hidden />
                                )}
                                {selectedMission.status}
                            </span>
                        </div>

                        <div className="mb-5 rounded-xl border border-border-base bg-bg-elevated p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex flex-col items-center gap-1">
                                    <div className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                                    <div className="h-8 w-0.5 rounded-full bg-slate-200" />
                                    <div className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                                </div>
                                <div className="flex flex-1 flex-col gap-4">
                                    <div>
                                        <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                            {logsPageCopy.modalSource}
                                        </div>
                                        <div className="text-sm font-bold text-text-primary">{selectedMission.source}</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                            {logsPageCopy.modalDestination}
                                        </div>
                                        <div className="text-sm font-bold text-text-primary">{selectedMission.destination}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mb-5 grid grid-cols-2 gap-3">
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                    {logsPageCopy.modalDistance}
                                </div>
                                <div className="text-lg font-black text-text-primary">{selectedMission.distance || 0} km</div>
                            </div>
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                    {logsPageCopy.modalSignals}
                                </div>
                                <div className="text-lg font-black text-sky-600 tabular-nums">
                                    {selectedMission.signalsCleared || 0}
                                </div>
                            </div>
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                    {logsPageCopy.modalNormalEta}
                                </div>
                                <div className="text-lg font-black text-text-primary tabular-nums">
                                    {selectedMission.normalETA || 0} min
                                </div>
                            </div>
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                    {logsPageCopy.modalOptimizedEta}
                                </div>
                                <div className="text-lg font-black text-emerald-600 tabular-nums">
                                    {selectedMission.optimizedETA || 0} min
                                </div>
                            </div>
                        </div>

                        {selectedMission.timeSaved > 0 && (
                            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                                <span className="flex items-center gap-2 text-sm font-bold text-emerald-500">
                                    <TimerIcon className="h-5 w-5" weight="duotone" aria-hidden />
                                    {logsPageCopy.modalTimeSaved}
                                </span>
                                <span className="text-2xl font-black tabular-nums text-emerald-600">
                                    {selectedMission.timeSaved} min
                                </span>
                            </div>
                        )}

                        <div className="mt-5 flex justify-between border-t border-border-base pt-4 text-xs font-medium text-text-muted">
                            <span>
                                {logsPageCopy.modalStarted}: {formatDate(selectedMission.startTime)}
                            </span>
                            {selectedMission.endTime && (
                                <span>
                                    {logsPageCopy.modalEnded}: {formatDate(selectedMission.endTime)}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @keyframes toastSlideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes modalPop {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                @media (prefers-reduced-motion: reduce) {
                    @keyframes toastSlideIn { from, to { opacity: 1; transform: none; } }
                    @keyframes modalPop { from, to { opacity: 1; transform: none; } }
                }
            `,
                }}
            />
        </>
    );
};

export default Logs;

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import TopBar from '../components/TopBar';
import { apiUrl, authHeaders } from '../services/api';
import { useAuth } from '../context/AuthContext';
import socket from '../services/socket';
import {
    illnessIcons,
    defaultIllnessIcon,
    statCardsSpec,
    statusBadgeSpec,
    trafficTone,
    pageIcons,
} from '../config/dispatchPage';
import { CircleNotch, Check } from '@phosphor-icons/react';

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

    const {
        emptyList: EmptyListIcon,
        emptyDetail: EmptyDetailIcon,
        recommendation: RecIcon,
        warn: WarnIcon,
        pickup: PickupIcon,
        hospital: HospitalIcon,
        route: RouteIcon,
        clock: ClockIcon,
        fleetUnit: FleetAmbulanceIcon,
    } = pageIcons;

    const fetchRequests = useCallback(async () => {
        try {
            const res = await fetch(apiUrl('/api/requests'), {
                headers: authHeaders(token),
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
                headers: authHeaders(token),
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

    useEffect(() => {
        if (!successMsg) return;
        const t = setTimeout(() => setSuccessMsg(''), 4500);
        return () => clearTimeout(t);
    }, [successMsg]);

    const fetchRecommendation = async (requestId) => {
        setLoadingRec(true);
        setRecommendation(null);
        try {
            const res = await fetch(apiUrl(`/api/dispatch/recommend/${requestId}`), {
                headers: authHeaders(token),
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

    const handleAssign = async (ambulanceId) => {
        if (!selectedRequest) return;
        setAssigning(true);
        try {
            const res = await fetch(apiUrl(`/api/dispatch/assign/${selectedRequest._id}`), {
                method: 'POST',
                headers: authHeaders(token),
                body: JSON.stringify({ ambulanceId }),
            });
            if (res.ok) {
                setSuccessMsg(`${ambulanceId} assigned to ${selectedRequest.patientName}`);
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

    const getStatusBadge = (status) => {
        const c = statusBadgeSpec[status] || statusBadgeSpec.PENDING;
        return (
            <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide ${c.bg} ${c.text}`}
            >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.dot}`} aria-hidden />
                {c.label}
            </span>
        );
    };

    const formatTime = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const IllnessIcon = ({ illness, className = 'h-5 w-5', weight = 'duotone' }) => {
        const Cmp = illnessIcons[illness] || defaultIllnessIcon;
        return <Cmp className={className} weight={weight} aria-hidden />;
    };

    const pendingCount = requests.filter((r) => r.status === 'PENDING').length;
    const activeCount = requests.filter((r) => ['ACCEPTED', 'EN_ROUTE'].includes(r.status)).length;
    const availableAmbCount = ambulances.filter((a) => a.status === 'available').length;

    const statValues = useMemo(
        () => ({
            pending: pendingCount,
            active: activeCount,
            fleet: availableAmbCount,
            fleetTotal: ambulances.length,
            total: requests.length,
        }),
        [pendingCount, activeCount, availableAmbCount, ambulances.length, requests.length]
    );

    if (loading) {
        return (
            <>
                <div className="relative z-[9999]">
                    <TopBar />
                </div>
                <div className="flex min-h-[min(70dvh,560px)] flex-1 items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <CircleNotch
                            className="h-14 w-14 motion-safe:animate-spin text-slate-700"
                            weight="bold"
                            aria-hidden
                        />
                        <p className="text-base font-medium text-text-secondary motion-safe:animate-pulse">Loading dispatch…</p>
                        <span className="sr-only">Loading</span>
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

            {successMsg && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed right-6 top-24 z-[10000] flex max-w-sm items-start gap-3 rounded-2xl border border-emerald-200/80 bg-bg-secondary px-4 py-3 shadow-lg shadow-slate-900/10 motion-safe:animate-[dispatchToast_0.28s_ease-out]"
                >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
                        <Check className="h-5 w-5" weight="bold" aria-hidden />
                    </span>
                    <p className="pt-1 text-sm font-medium leading-snug text-text-primary">{successMsg}</p>
                </div>
            )}

            <div className="flex w-full flex-1 flex-col gap-8">
                <header className="flex flex-col gap-1 border-b border-border-base pb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Smart dispatch</h1>
                    <p className="max-w-2xl text-base leading-relaxed text-text-secondary">
                        Prioritize pending cases, review recommendations, and assign units with live fleet status.
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statCardsSpec.map(({ id, label, sublabel, Icon, iconWrap, fraction }) => {
                        let primary = statValues[id];
                        let secondary = null;
                        if (fraction) {
                            primary = statValues.fleet;
                            secondary = statValues.fleetTotal;
                        }
                        return (
                            <div
                                key={id}
                                className="group flex items-center gap-4 rounded-2xl border border-border-base bg-bg-secondary/90 p-5 shadow-sm ring-1 ring-slate-900/[0.04] transition duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:shadow-md"
                            >
                                <div
                                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconWrap}`}
                                >
                                    <Icon className="h-6 w-6" weight="duotone" aria-hidden />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">{label}</p>
                                    <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight text-text-primary">
                                        {fraction ? (
                                            <>
                                                {primary}
                                                <span className="text-base font-medium text-text-muted">/{secondary}</span>
                                            </>
                                        ) : (
                                            primary
                                        )}
                                    </p>
                                    <p className="mt-0.5 text-xs text-text-secondary">{sublabel}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-5">
                    <section
                        aria-labelledby="dispatch-requests-heading"
                        className="flex min-h-[420px] flex-col overflow-hidden rounded-2xl border border-border-base bg-bg-secondary shadow-sm ring-1 ring-slate-900/[0.04] lg:col-span-2"
                    >
                        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border-base px-5 py-4">
                            <div>
                                <h2 id="dispatch-requests-heading" className="text-lg font-semibold text-text-primary">
                                    Incoming requests
                                </h2>
                                <p className="mt-0.5 text-sm text-text-secondary">{requests.length} in queue</p>
                            </div>
                            {pendingCount > 0 && (
                                <span className="shrink-0 rounded-full bg-accent-red px-2.5 py-1 text-xs font-semibold text-white motion-safe:animate-pulse">
                                    {pendingCount} pending
                                </span>
                            )}
                        </div>
                        <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
                            {requests.length === 0 ? (
                                <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-bg-elevated text-text-secondary">
                                        <EmptyListIcon className="h-9 w-9" weight="duotone" aria-hidden />
                                    </div>
                                    <p className="text-base font-semibold text-text-primary">No requests yet</p>
                                    <p className="mt-1 max-w-xs text-sm leading-relaxed text-text-secondary">
                                        New emergency requests will show up here automatically.
                                    </p>
                                </div>
                            ) : (
                                requests.map((req) => (
                                    <button
                                        key={req._id}
                                        type="button"
                                        onClick={() => handleSelectRequest(req)}
                                        aria-pressed={selectedRequest?._id === req._id}
                                        className={`w-full rounded-xl border p-4 text-left transition duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${
                                            selectedRequest?._id === req._id
                                                ? 'border-sky-500/30 bg-sky-500/10 shadow-sm ring-1 ring-sky-500/20'
                                                : 'border-border-base bg-bg-secondary hover:border-border-base hover:bg-bg-elevated/80'
                                        }`}
                                    >
                                        <div className="mb-2 flex items-start justify-between gap-2">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg-elevated text-slate-700">
                                                    <IllnessIcon illness={req.illness} className="h-5 w-5" />
                                                </span>
                                                <div className="min-w-0">
                                                    <h3 className="truncate font-semibold text-text-primary">{req.patientName}</h3>
                                                    <p className="text-xs font-medium text-text-muted">{req.requestId}</p>
                                                </div>
                                            </div>
                                            {getStatusBadge(req.status)}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-text-secondary">
                                            <span className="inline-flex items-center gap-1">
                                                <PickupIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden />
                                                {req.pickupLocation}
                                            </span>
                                            <RouteIcon className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden />
                                            <span className="inline-flex items-center gap-1">
                                                <HospitalIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden />
                                                {req.hospital}
                                            </span>
                                        </div>
                                        <div className="mt-3 flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-text-muted">
                                                <ClockIcon className="h-3.5 w-3.5" aria-hidden />
                                                {formatTime(req.createdAt)}
                                            </span>
                                            {req.assignedAmbulance && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 text-[11px] font-semibold text-sky-500">
                                                    <FleetAmbulanceIcon className="h-3.5 w-3.5" weight="fill" aria-hidden />
                                                    {req.assignedAmbulance}
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </section>

                    <div className="flex min-h-0 flex-col gap-6 lg:col-span-3">
                        {!selectedRequest ? (
                            <div className="flex min-h-[320px] flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border-base bg-gradient-to-b from-bg-elevated/50 to-bg-secondary px-8 py-14 text-center">
                                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900 text-white shadow-lg shadow-slate-900/20">
                                    <EmptyDetailIcon className="h-10 w-10" weight="duotone" aria-hidden />
                                </div>
                                <h3 className="text-xl font-semibold text-text-primary">Select a request</h3>
                                <p className="mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
                                    Choose a pending item to load distance, traffic, and ETA-based recommendations. Assigned
                                    requests stay readable without re-running optimization.
                                </p>
                            </div>
                        ) : (
                            <>
                                <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/[0.04]">
                                    <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                                        <div className="flex min-w-0 items-start gap-3">
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-bg-elevated">
                                                <IllnessIcon illness={selectedRequest.illness} className="h-7 w-7" />
                                            </span>
                                            <div>
                                                <h2 className="text-xl font-semibold text-text-primary">{selectedRequest.patientName}</h2>
                                                <p className="mt-1 text-sm text-text-secondary">
                                                    {selectedRequest.requestId}
                                                    <span className="mx-1.5 text-slate-300">·</span>
                                                    {selectedRequest.illness}
                                                </p>
                                            </div>
                                        </div>
                                        {getStatusBadge(selectedRequest.status)}
                                    </div>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="rounded-xl border border-border-base bg-bg-elevated/80 p-4">
                                            <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                                <PickupIcon className="h-4 w-4 text-text-muted" aria-hidden />
                                                Pickup
                                            </p>
                                            <p className="text-sm font-medium text-text-primary">{selectedRequest.pickupLocation}</p>
                                        </div>
                                        <div className="rounded-xl border border-border-base bg-bg-elevated/80 p-4">
                                            <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                                <HospitalIcon className="h-4 w-4 text-text-muted" aria-hidden />
                                                Hospital
                                            </p>
                                            <p className="text-sm font-medium text-text-primary">{selectedRequest.hospital}</p>
                                        </div>
                                    </div>
                                </section>

                                {selectedRequest.status === 'PENDING' && (
                                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/[0.04]">
                                        <h3 className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-text-primary">
                                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                                                <RecIcon className="h-4 w-4" weight="fill" aria-hidden />
                                            </span>
                                            Dispatch recommendation
                                        </h3>

                                        {loadingRec ? (
                                            <div className="flex flex-col items-center justify-center gap-4 py-12">
                                                <CircleNotch
                                                    className="h-10 w-10 motion-safe:animate-spin text-sky-600"
                                                    weight="bold"
                                                    aria-hidden
                                                />
                                                <p className="text-sm font-medium text-text-secondary motion-safe:animate-pulse">
                                                    Analyzing routes and availability…
                                                </p>
                                            </div>
                                        ) : recommendation?.recommended ? (
                                            <>
                                                <div className="mb-5 rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/5 via-bg-secondary to-indigo-500/5 p-5 ring-1 ring-sky-500/10">
                                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-md shadow-sky-600/25">
                                                                <FleetAmbulanceIcon className="h-8 w-8" weight="fill" aria-hidden />
                                                            </div>
                                                            <div>
                                                                <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-600/90">
                                                                    Recommended unit
                                                                </p>
                                                                <p className="text-xl font-semibold tabular-nums text-text-primary">
                                                                    {recommendation.recommended.id}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <span className="rounded-full bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-500">
                                                            Best match
                                                        </span>
                                                    </div>

                                                    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                                                        <div className="rounded-xl border border-border-base bg-bg-secondary/70 p-3 backdrop-blur-sm">
                                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                                Distance
                                                            </p>
                                                            <p className="mt-1 text-lg font-semibold tabular-nums text-text-primary">
                                                                {recommendation.recommended.distance}{' '}
                                                                <span className="text-xs font-medium text-text-secondary">km</span>
                                                            </p>
                                                        </div>
                                                        <div className="rounded-xl border border-white/80 bg-bg-secondary/70 p-3 backdrop-blur-sm">
                                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                                Traffic
                                                            </p>
                                                            <p
                                                                className={`mt-1 text-lg font-semibold ${trafficTone[recommendation.recommended.traffic] || 'text-slate-700'}`}
                                                            >
                                                                {recommendation.recommended.traffic}
                                                            </p>
                                                        </div>
                                                        <div className="rounded-xl border border-white/80 bg-bg-secondary/70 p-3 backdrop-blur-sm">
                                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">ETA</p>
                                                            <p className="mt-1 text-lg font-semibold tabular-nums text-sky-700">
                                                                {recommendation.recommended.eta}{' '}
                                                                <span className="text-xs font-medium text-sky-600/80">min</span>
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="rounded-xl border border-sky-100 bg-bg-secondary/80 px-4 py-3">
                                                        <p className="text-sm font-medium leading-relaxed text-sky-900">
                                                            {recommendation.reason}
                                                        </p>
                                                    </div>
                                                </div>

                                                {recommendation.alternatives?.length > 0 && (
                                                    <div className="mb-5">
                                                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                                            Other units
                                                        </p>
                                                        <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                                            {recommendation.alternatives.map((alt) => (
                                                                <div
                                                                    key={alt.id}
                                                                    className="flex min-w-[168px] shrink-0 items-center gap-3 rounded-xl border border-border-base bg-bg-elevated px-4 py-3"
                                                                >
                                                                    <FleetAmbulanceIcon
                                                                        className="h-5 w-5 text-text-secondary"
                                                                        weight="duotone"
                                                                        aria-hidden
                                                                    />
                                                                    <div>
                                                                        <p className="text-xs font-semibold text-text-primary">{alt.id}</p>
                                                                        <p className="text-[11px] font-medium text-text-secondary">
                                                                            {alt.distance} km · {alt.eta} min
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex flex-col gap-3 sm:flex-row">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleAssign(recommendation.recommended.id)}
                                                        disabled={assigning}
                                                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-sky-600/25 transition duration-200 ease-out hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55"
                                                    >
                                                        {assigning ? (
                                                            <CircleNotch className="h-4 w-4 motion-safe:animate-spin" weight="bold" aria-hidden />
                                                        ) : (
                                                            <Check className="h-4 w-4" weight="bold" aria-hidden />
                                                        )}
                                                        Assign {recommendation.recommended.id}
                                                    </button>

                                                    <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                                                        <label className="sr-only" htmlFor="manual-ambulance">
                                                            Manual unit override
                                                        </label>
                                                        <select
                                                            id="manual-ambulance"
                                                            value={manualAmbulance}
                                                            onChange={(e) => setManualAmbulance(e.target.value)}
                                                            className="min-h-[48px] flex-1 cursor-pointer rounded-xl border border-border-base bg-bg-elevated px-3 py-3 text-sm font-medium text-text-primary outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20"
                                                        >
                                                            <option value="">Manual override…</option>
                                                            {ambulances
                                                                .filter((a) => a.status === 'available')
                                                                .map((a) => (
                                                                    <option key={a.id} value={a.id}>
                                                                        {a.id} — {a.baseLocation}
                                                                    </option>
                                                                ))}
                                                        </select>
                                                        <button
                                                            type="button"
                                                            onClick={() => manualAmbulance && handleAssign(manualAmbulance)}
                                                            disabled={!manualAmbulance || assigning}
                                                            className="min-h-[48px] shrink-0 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            Assign
                                                        </button>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="py-10 text-center">
                                                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                                                    <WarnIcon className="h-8 w-8" weight="duotone" aria-hidden />
                                                </div>
                                                <p className="text-base font-semibold text-text-primary">No ambulances available</p>
                                                <p className="mt-1 text-sm text-text-secondary">All units are on active missions.</p>
                                            </div>
                                        )}
                                    </section>
                                )}

                                {selectedRequest.status !== 'PENDING' && selectedRequest.assignedAmbulance && (
                                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/[0.04]">
                                        <div className="mb-4 flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                                                <Check className="h-6 w-6" weight="bold" aria-hidden />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-text-primary">Already dispatched</p>
                                                <p className="text-xs text-text-secondary">This request has an assigned unit.</p>
                                            </div>
                                        </div>
                                        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                                            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
                                                Assigned unit
                                            </p>
                                            <p className="mt-1 flex items-center gap-2 text-xl font-semibold tabular-nums text-emerald-900">
                                                <FleetAmbulanceIcon className="h-7 w-7" weight="fill" aria-hidden />
                                                {selectedRequest.assignedAmbulance}
                                            </p>
                                        </div>
                                    </section>
                                )}
                            </>
                        )}

                        <section className="overflow-hidden rounded-2xl border border-border-base bg-bg-secondary shadow-sm ring-1 ring-slate-900/[0.04]">
                            <div className="border-b border-border-base px-5 py-4">
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-text-primary">Fleet overview</h3>
                                <p className="mt-0.5 text-sm text-text-secondary">{ambulances.length} units</p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[520px] text-left text-sm">
                                    <thead className="border-b border-border-base bg-bg-elevated/80 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                        <tr>
                                            <th scope="col" className="px-5 py-3">
                                                Unit
                                            </th>
                                            <th scope="col" className="px-5 py-3">
                                                Base
                                            </th>
                                            <th scope="col" className="px-5 py-3">
                                                Status
                                            </th>
                                            <th scope="col" className="px-5 py-3">
                                                Mission
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ambulances.map((amb) => (
                                            <tr
                                                key={amb.id}
                                                className="border-b border-border-base transition-colors hover:bg-bg-elevated/80"
                                            >
                                                <td className="px-5 py-3">
                                                    <span className="inline-flex items-center gap-2 font-semibold text-text-primary">
                                                        <FleetAmbulanceIcon className="h-4 w-4 text-text-secondary" weight="duotone" aria-hidden />
                                                        {amb.id}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 text-xs font-medium text-text-secondary">{amb.baseLocation}</td>
                                                <td className="px-5 py-3">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide border ${
                                                            amb.status === 'available'
                                                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                                                                : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`h-1.5 w-1.5 rounded-full ${
                                                                amb.status === 'available' ? 'bg-emerald-500 motion-safe:animate-pulse' : 'bg-rose-500'
                                                            }`}
                                                            aria-hidden
                                                        />
                                                        {amb.status === 'available' ? 'Available' : 'Busy'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 text-xs font-medium text-text-secondary">
                                                    {amb.currentMission ? (
                                                        <span className="inline-flex rounded-full border border-sky-500/20 bg-sky-500/10 px-2 py-0.5 font-semibold text-sky-500">
                                                            {amb.currentMission}
                                                        </span>
                                                    ) : (
                                                        '—'
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                </div>
            </div>

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @keyframes dispatchToast { from { opacity: 0; transform: translateX(12px); } to { opacity: 1; transform: translateX(0); } }
                @media (prefers-reduced-motion: reduce) {
                  @keyframes dispatchToast { from { opacity: 0; } to { opacity: 1; } }
                }
            `,
                }}
            />
        </>
    );
};

export default SmartDispatch;

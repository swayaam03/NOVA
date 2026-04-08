import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiUrl, authHeaders } from '../services/api';
import { peoplePageIcons } from '../config/peoplePortalPage';

const PeopleRequestHistory = () => {
    const { user, token } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedId, setExpandedId] = useState(null);

    const {
        loading: LoadingIcon,
        errorState: ErrorIcon,
        emptyHistory: EmptyIcon,
        retry: RetryIcon,
        historyClock: ClockIcon,
        historyPickup: PickupIcon,
        historyHospital: HospitalIcon,
        historyChevronDown: ChevronDownIcon,
        historyChevronUp: ChevronUpIcon,
        historyAmbulance: AmbulanceIcon,
        historySignals: SignalsIcon,
    } = peoplePageIcons;

    const fetchHistory = useCallback(async () => {
        if (!token || !user?.id) {
            setLoading(false);
            return;
        }
        setError(null);
        try {
            const response = await fetch(apiUrl(`/api/request/user/${user.id}`), {
                headers: authHeaders(token),
            });
            if (response.ok) {
                const data = await response.json();
                setRequests(data);
            } else {
                setError(`${response.status} ${response.statusText}`);
            }
        } catch (err) {
            setError(err.message || 'Network error');
        } finally {
            setLoading(false);
        }
    }, [user?.id, token]);

    useEffect(() => {
        setLoading(true);
        fetchHistory();
    }, [fetchHistory]);

    const getStatusStyle = (status) => {
        switch (status) {
            case 'COMPLETED':
                return 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/80';
            case 'PENDING':
                return 'bg-amber-100 text-amber-800 ring-1 ring-amber-200/80';
            case 'ACCEPTED':
            case 'EN_ROUTE':
            case 'ONGOING':
                return 'bg-sky-100 text-sky-800 ring-1 ring-sky-200/80';
            default:
                return 'bg-bg-elevated text-slate-700 ring-1 ring-slate-200/80';
        }
    };

    const getStatusText = (status) => {
        if (status === 'COMPLETED') return 'Completed';
        if (status === 'PENDING') return 'Pending';
        if (status === 'ACCEPTED' || status === 'EN_ROUTE') return 'Ongoing';
        return status;
    };

    const toggleExpand = (id) => {
        setExpandedId((prev) => (prev === id ? null : id));
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="mx-auto w-full max-w-[420px] pb-12">
            <header className="px-2 pb-4 pt-2">
                <h1 className="text-2xl font-semibold tracking-tight text-text-primary">My requests</h1>
                <p className="mt-1 text-sm font-medium text-text-secondary">Past emergency requests and outcomes</p>
            </header>

            <div className="flex flex-col gap-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center gap-3 py-20">
                        <LoadingIcon className="h-11 w-11 motion-safe:animate-spin text-accent-red" weight="bold" aria-hidden />
                        <p className="text-sm font-medium text-text-secondary motion-safe:animate-pulse">Loading history…</p>
                        <span className="sr-only">Loading</span>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200/90 bg-rose-50 p-8 text-center ring-1 ring-rose-100/60">
                        <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-accent-red">
                            <ErrorIcon className="h-8 w-8" weight="duotone" aria-hidden />
                        </span>
                        <h2 className="mb-1 text-lg font-semibold text-rose-900">Could not load history</h2>
                        <p className="mb-4 text-sm text-accent-red">{error}</p>
                        <button
                            type="button"
                            onClick={() => {
                                setLoading(true);
                                fetchHistory();
                            }}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent-red px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-600/25 transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2"
                        >
                            <RetryIcon className="h-4 w-4" weight="bold" aria-hidden />
                            Retry
                        </button>
                    </div>
                ) : requests.length === 0 ? (
                    <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-border-base bg-bg-secondary p-8 text-center shadow-sm ring-1 ring-slate-900/4">
                        <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-bg-elevated text-text-secondary">
                            <EmptyIcon className="h-8 w-8" weight="duotone" aria-hidden />
                        </span>
                        <h2 className="mb-1 text-lg font-semibold text-text-primary">No requests yet</h2>
                        <p className="text-sm text-text-secondary">Your emergency request history will show here.</p>
                    </div>
                ) : (
                    requests.map((req) => (
                        <article
                            key={req._id}
                            className="overflow-hidden rounded-2xl border border-border-base bg-bg-secondary shadow-sm ring-1 ring-slate-900/4 transition hover:shadow-md"
                        >
                            <button
                                type="button"
                                onClick={() => toggleExpand(req._id)}
                                aria-expanded={expandedId === req._id}
                                className="flex w-full flex-col p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-red"
                            >
                                <div className="mb-3 flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h2 className="font-semibold text-text-primary">{req.patientName}&apos;s request</h2>
                                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-text-secondary">
                                            <ClockIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                            {formatDate(req.createdAt)}
                                        </p>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${getStatusStyle(req.status)}`}
                                    >
                                        {getStatusText(req.status)}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-50 text-accent-red ring-1 ring-rose-100/80">
                                        <HospitalIcon className="h-4 w-4" weight="duotone" aria-hidden />
                                    </div>
                                    <span className="line-clamp-1 flex-1 text-sm font-semibold text-text-primary">{req.hospital}</span>
                                    {expandedId === req._id ? (
                                        <ChevronUpIcon className="h-5 w-5 shrink-0 text-text-muted" aria-hidden />
                                    ) : (
                                        <ChevronDownIcon className="h-5 w-5 shrink-0 text-text-muted" aria-hidden />
                                    )}
                                </div>
                            </button>

                            {expandedId === req._id ? (
                                <div className="border-t border-dashed border-border-base px-5 pb-5 pt-4">
                                    <div className="grid gap-3">
                                        <div className="flex items-center gap-3 rounded-xl bg-bg-elevated p-3 ring-1 ring-slate-100/80">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                                                <PickupIcon className="h-5 w-5" weight="duotone" aria-hidden />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                                                    Pickup
                                                </p>
                                                <p className="mt-0.5 text-xs font-semibold text-text-primary">
                                                    {req.pickupLocation || 'Unknown'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 rounded-xl bg-bg-elevated p-3 ring-1 ring-slate-100/80">
                                            <div className="flex min-w-0 flex-1 items-start gap-2">
                                                <AmbulanceIcon className="mt-0.5 h-4 w-4 shrink-0 text-text-secondary" weight="duotone" aria-hidden />
                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                                                        Ambulance
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-semibold text-text-primary">
                                                        {req.assignedAmbulance || 'Awaiting'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="min-w-0 flex-1 border-l border-border-base pl-3">
                                                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                                                    <SignalsIcon className="h-3 w-3" aria-hidden />
                                                    Signals cleared
                                                </p>
                                                <p className="mt-0.5 text-xs font-semibold text-emerald-600">
                                                    {req.signalsCleared ?? '—'}
                                                </p>
                                            </div>
                                        </div>

                                        {req.status === 'COMPLETED' ? (
                                            <div className="flex gap-2">
                                                <div className="flex-1 rounded-xl bg-sky-50 p-3 ring-1 ring-sky-100/80">
                                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-600">
                                                        Time taken
                                                    </p>
                                                    <p className="mt-0.5 text-sm font-semibold tabular-nums text-sky-800">
                                                        {req.timeTaken != null && req.timeTaken !== ''
                                                            ? `${req.timeTaken} min`
                                                            : '—'}
                                                    </p>
                                                </div>
                                                <div className="flex-1 rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-100/80">
                                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                                                        Time saved
                                                    </p>
                                                    <p className="mt-0.5 text-sm font-semibold tabular-nums text-emerald-800">
                                                        {req.timeSaved != null && req.timeSaved !== ''
                                                            ? `${req.timeSaved} min`
                                                            : '—'}
                                                    </p>
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>
                                </div>
                            ) : null}
                        </article>
                    ))
                )}
            </div>
        </div>
    );
};

export default PeopleRequestHistory;

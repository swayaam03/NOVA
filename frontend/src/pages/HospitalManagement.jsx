import React, { useState, useEffect, useCallback, useMemo } from 'react';
import TopBar from '../components/TopBar';
import { apiUrl, authHeaders } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
    statCardsSpec,
    loadFilterSpec,
    loadBadgeSpec,
    availabilityBarSpec,
    modalStatSpec,
    pageIcons,
    loadDotToneClass,
} from '../config/hospitalsPage';

const HospitalManagement = () => {
    const { token } = useAuth();
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [loadFilter, setLoadFilter] = useState('all');
    const [selectedHospital, setSelectedHospital] = useState(null);

    const {
        search: SearchIcon,
        hospital: HospitalIcon,
        empty: EmptyIcon,
        location: MapPinIcon,
        close: CloseIcon,
        coords: CrosshairIcon,
        detail: DetailIcon,
        loading: LoadingIcon,
        emergency: EmergencyIcon,
        clock: ClockIcon,
        ambulance: AmbulanceIcon,
        dot: DotIcon,
    } = pageIcons;

    const fetchHospitals = useCallback(async () => {
        try {
            const res = await fetch(apiUrl('/api/hospitals'), {
                headers: authHeaders(token),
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
    }, [token]);

    useEffect(() => {
        fetchHospitals();
        const interval = setInterval(fetchHospitals, 15000);
        return () => clearInterval(interval);
    }, [fetchHospitals]);

    useEffect(() => {
        if (!selectedHospital) return;
        const onKey = (e) => {
            if (e.key === 'Escape') setSelectedHospital(null);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [selectedHospital]);

    const totalAmbulances = hospitals.reduce((s, h) => s + h.totalAmbulances, 0);
    const totalAvailable = hospitals.reduce((s, h) => s + h.availableAmbulances, 0);
    const totalEmergencies = hospitals.reduce((s, h) => s + h.activeEmergencies, 0);
    const avgResponse =
        hospitals.length > 0
            ? Math.round(hospitals.reduce((s, h) => s + h.avgResponseTime, 0) / hospitals.length)
            : 0;

    const summary = useMemo(
        () => ({
            hospitalCount: hospitals.length,
            fleetAvailable: totalAvailable,
            fleetTotal: totalAmbulances,
            emergencies: totalEmergencies,
            avgResponse,
        }),
        [hospitals.length, totalAvailable, totalAmbulances, totalEmergencies, avgResponse]
    );

    const filtered = hospitals
        .filter((h) => loadFilter === 'all' || h.load === loadFilter)
        .filter(
            (h) =>
                h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                h.location.toLowerCase().includes(searchQuery.toLowerCase())
        );

    const LoadBadge = ({ load }) => {
        const c = loadBadgeSpec[load] || loadBadgeSpec.low;
        return (
            <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${c.bg} ${c.text}`}
            >
                <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.dot} ${c.pulse ? 'motion-safe:animate-pulse' : ''}`}
                    aria-hidden
                />
                {c.label}
            </span>
        );
    };

    const barClassForPct = (pct) => {
        const t = availabilityBarSpec.thresholds.find((row) => pct >= row.minPct);
        return t ? t.bar : availabilityBarSpec.thresholds[availabilityBarSpec.thresholds.length - 1].bar;
    };

    const AvailabilityBar = ({ available, total }) => {
        const pct = total > 0 ? (available / total) * 100 : 0;
        const barColor = barClassForPct(pct);
        return (
            <div className="w-full">
                <div className="mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                        <AmbulanceIcon className="h-3.5 w-3.5 text-text-muted" weight="duotone" aria-hidden />
                        Ambulances
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-text-primary">
                        {available}/{total}
                    </span>
                </div>
                <div
                    className={`h-2 w-full overflow-hidden rounded-full ${availabilityBarSpec.track}`}
                    role="progressbar"
                    aria-valuenow={Math.round(pct)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Ambulance availability ${Math.round(pct)} percent`}
                >
                    <div
                        className={`h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${barColor}`}
                        style={{ width: `${pct}%` }}
                    />
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <>
                <div className="relative z-[9999]">
                    <TopBar />
                </div>
                <div className="flex min-h-[min(70dvh,560px)] flex-1 items-center justify-center">
                    <LoadingIcon
                        className="h-14 w-14 motion-safe:animate-spin text-slate-700"
                        weight="bold"
                        aria-hidden
                    />
                    <span className="sr-only">Loading hospitals</span>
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
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Hospitals</h1>
                    <p className="mt-1 max-w-2xl text-base leading-relaxed text-text-secondary">
                        Monitor facility load, ambulance availability, and network response times in one place.
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statCardsSpec.map(({ id, label, sublabel, Icon, iconWrap, format, statKey, statKeyNum, statKeyDen, suffix }) => (
                        <div
                            key={id}
                            className="group flex items-center gap-4 rounded-2xl border border-border-base bg-bg-secondary/90 p-5 shadow-sm ring-1 ring-slate-900/4 transition duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:shadow-md"
                        >
                            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconWrap}`}>
                                <Icon className="h-6 w-6" weight="duotone" aria-hidden />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">{label}</p>
                                <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight text-text-primary">
                                    {format === 'fraction' ? (
                                        <>
                                            {summary[statKeyNum]}
                                            <span className="text-base font-medium text-text-muted">/{summary[statKeyDen]}</span>
                                        </>
                                    ) : (
                                        <>
                                            {summary[statKey]}
                                            {suffix || ''}
                                        </>
                                    )}
                                </p>
                                <p className="mt-0.5 text-xs text-text-secondary">{sublabel}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <section
                    aria-label="Search and filters"
                    className="flex flex-col gap-4 rounded-2xl border border-border-base bg-bg-secondary p-4 shadow-sm ring-1 ring-slate-900/4 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="relative w-full sm:w-80">
                        <label htmlFor="hospital-search" className="sr-only">
                            Search hospitals
                        </label>
                        <SearchIcon
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                            aria-hidden
                        />
                        <input
                            id="hospital-search"
                            type="search"
                            autoComplete="off"
                            placeholder="Search by name or area…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="min-h-[48px] w-full rounded-xl border border-border-base bg-bg-elevated py-2.5 pl-10 pr-4 text-sm font-medium text-text-primary outline-none transition placeholder:text-text-muted focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20"
                        />
                    </div>

                    <div
                        className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:pb-0 [&::-webkit-scrollbar]:hidden"
                        role="group"
                        aria-label="Filter by load level"
                    >
                        {loadFilterSpec.map(({ key, label, tone, useDot }) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setLoadFilter(key)}
                                aria-pressed={loadFilter === key}
                                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
                                    loadFilter === key
                                        ? 'bg-slate-900 text-white'
                                        : 'bg-bg-elevated text-text-secondary hover:bg-slate-200'
                                }`}
                            >
                                {useDot && (
                                    <DotIcon className={`h-2 w-2 shrink-0 ${loadDotToneClass[tone]}`} weight="fill" aria-hidden />
                                )}
                                {label}
                            </button>
                        ))}
                    </div>
                </section>

                {filtered.length === 0 ? (
                    <div className="rounded-2xl border border-border-base bg-bg-secondary px-8 py-16 text-center shadow-sm ring-1 ring-slate-900/4">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-bg-elevated text-text-secondary">
                            <EmptyIcon className="h-9 w-9" weight="duotone" aria-hidden />
                        </div>
                        <h2 className="text-lg font-semibold text-text-primary">No hospitals match</h2>
                        <p className="mt-1 text-sm text-text-secondary">Try another search term or load filter.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {filtered.map((hospital) => (
                            <button
                                key={hospital.id}
                                type="button"
                                onClick={() => setSelectedHospital(hospital)}
                                className="group w-full rounded-2xl border border-border-base bg-bg-secondary text-left shadow-sm ring-1 ring-slate-900/4 transition duration-200 ease-out hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 motion-safe:hover:-translate-y-0.5"
                            >
                                <div className="p-5 pb-4">
                                    <div className="mb-4 flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/15">
                                                <HospitalIcon className="h-6 w-6" weight="duotone" aria-hidden />
                                            </span>
                                            <div className="min-w-0">
                                                <h3 className="truncate text-sm font-semibold text-text-primary transition-colors group-hover:text-sky-700">
                                                    {hospital.name}
                                                </h3>
                                                <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-text-secondary">
                                                    <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden />
                                                    <span className="truncate">{hospital.location}</span>
                                                </p>
                                            </div>
                                        </div>
                                        <LoadBadge load={hospital.load} />
                                    </div>
                                    <AvailabilityBar
                                        available={hospital.availableAmbulances}
                                        total={hospital.totalAmbulances}
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t border-border-base bg-bg-elevated/80 px-5 py-3.5">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
                                        <EmergencyIcon className="h-4 w-4 text-rose-500" weight="duotone" aria-hidden />
                                        {hospital.activeEmergencies} active
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-text-secondary">
                                        <ClockIcon className="h-3.5 w-3.5 text-text-muted" aria-hidden />
                                        ~{hospital.avgResponseTime} min avg
                                    </span>
                                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-sky-700">
                                        Details
                                        <DetailIcon className="h-3.5 w-3.5" aria-hidden />
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {selectedHospital && (
                <div
                    className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm motion-safe:animate-[hospitalModalBackdrop_0.2s_ease-out]"
                    role="presentation"
                    onClick={() => setSelectedHospital(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="hospital-modal-title"
                        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border-base bg-bg-secondary p-8 shadow-2xl motion-safe:animate-[hospitalModalPanel_0.22s_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedHospital(null)}
                            aria-label="Close hospital details"
                            className="absolute right-4 top-4 rounded-lg p-2 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                        >
                            <CloseIcon className="h-6 w-6" aria-hidden />
                        </button>

                        <div className="mb-6 flex items-center gap-4 pr-10">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/15">
                                <HospitalIcon className="h-8 w-8" weight="duotone" aria-hidden />
                            </div>
                            <div className="min-w-0">
                                <h2 id="hospital-modal-title" className="text-xl font-semibold text-text-primary">
                                    {selectedHospital.name}
                                </h2>
                                <p className="mt-1 flex items-center gap-1 text-sm font-medium text-text-secondary">
                                    <MapPinIcon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden />
                                    {selectedHospital.location}
                                </p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <LoadBadge load={selectedHospital.load} />
                        </div>

                        <div className="mb-6 grid grid-cols-2 gap-4">
                            {modalStatSpec.map(({ label, valueKey, wrap, labelClass, valueClass, suffix }) => (
                                <div key={valueKey} className={`rounded-xl border p-4 ${wrap}`}>
                                    <div className={`mb-1 text-sm font-medium ${labelClass}`}>{label}</div>
                                    <div className={`text-2xl font-semibold tabular-nums ${valueClass}`}>
                                        {selectedHospital[valueKey]}
                                        {suffix || ''}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mb-6">
                            <AvailabilityBar
                                available={selectedHospital.availableAmbulances}
                                total={selectedHospital.totalAmbulances}
                            />
                        </div>

                        <div className="mb-6 rounded-xl border border-border-base bg-bg-elevated p-4">
                            <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                <CrosshairIcon className="h-4 w-4 text-text-muted" aria-hidden />
                                Coordinates
                            </p>
                            <p className="text-sm font-medium tabular-nums text-text-primary">
                                {selectedHospital.coords[0].toFixed(4)}°N, {selectedHospital.coords[1].toFixed(4)}°E
                            </p>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => setSelectedHospital(null)}
                                className="min-h-[48px] rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @keyframes hospitalModalBackdrop { from { opacity: 0; } to { opacity: 1; } }
                @keyframes hospitalModalPanel { from { opacity: 0; transform: scale(0.98) translateY(6px); } to { opacity: 1; transform: scale(1) translateY(0); } }
                @media (prefers-reduced-motion: reduce) {
                  @keyframes hospitalModalBackdrop { from { opacity: 1; } to { opacity: 1; } }
                  @keyframes hospitalModalPanel { from { opacity: 1; } to { opacity: 1; } }
                }
            `,
                }}
            />
        </>
    );
};

export default HospitalManagement;

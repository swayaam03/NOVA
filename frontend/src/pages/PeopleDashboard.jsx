import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiUrl, authHeaders } from '../services/api';
import { LOCATIONS } from '../data/locations';
import socket from '../services/socket';
import { peopleIllnessOptions, peopleStatusSteps, peopleFormLabels, peoplePageIcons } from '../config/peoplePortalPage';

const FieldLabel = ({ spec, htmlFor }) => {
    const Icon = spec.Icon;
    return (
        <div className="mb-2">
            <label
                htmlFor={htmlFor}
                className="flex cursor-pointer items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-text-secondary sm:text-xs sm:tracking-wider"
            >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bg-elevated text-text-secondary ring-1 ring-slate-200/80">
                    <Icon className="h-4 w-4" weight="duotone" aria-hidden />
                </span>
                <span className="leading-tight">{spec.title}</span>
            </label>
            {spec.hint ? (
                <p className="mt-1.5 pl-[2.75rem] text-xs font-medium leading-snug text-text-muted">{spec.hint}</p>
            ) : null}
        </div>
    );
};

const PeopleDashboard = () => {
    const { token } = useAuth();
    const [hospital, setHospital] = useState('');
    const [pickupLocation, setPickupLocation] = useState('');
    const [patientName, setPatientName] = useState('');
    const [illness, setIllness] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeRequest, setActiveRequest] = useState(null);

    const {
        heroAmbulance: HeroAmbulanceIcon,
        assignedUnit: AssignedAmbulanceIcon,
        submit: SubmitIcon,
        loading: LoadingIcon,
        stepDone: StepDoneIcon,
    } = peoplePageIcons;

    const PickupIcon = peopleFormLabels.pickup.Icon;
    const HospitalIcon = peopleFormLabels.hospital.Icon;

    const fetchMyRequests = useCallback(async () => {
        try {
            const res = await fetch(apiUrl('/api/requests/my'), {
                headers: authHeaders(token),
            });
            if (res.ok) {
                const data = await res.json();
                const active = data.find((r) => !['COMPLETED', 'REJECTED'].includes(r.status));
                if (active) setActiveRequest(active);
            }
        } catch (err) {
            console.error('Error fetching requests:', err);
        }
    }, [token]);

    useEffect(() => {
        fetchMyRequests();
    }, [fetchMyRequests]);

    useEffect(() => {
        const handleStatusUpdate = (data) => {
            if (activeRequest && data.requestId === activeRequest.requestId) {
                setActiveRequest((prev) => ({
                    ...prev,
                    status: data.status,
                    assignedAmbulance: data.ambulanceId || prev?.assignedAmbulance,
                }));
            }
        };

        const handleAccepted = (request) => {
            if (activeRequest && request.requestId === activeRequest.requestId) {
                setActiveRequest((prev) => ({
                    ...prev,
                    status: 'ACCEPTED',
                    assignedAmbulance: request.assignedAmbulance,
                }));
            }
        };

        const handleRejected = (request) => {
            if (activeRequest && request.requestId === activeRequest.requestId) {
                setActiveRequest((prev) => ({ ...prev, status: 'REJECTED' }));
            }
        };

        socket.on('request:statusUpdate', handleStatusUpdate);
        socket.on('request:accepted', handleAccepted);
        socket.on('request:rejected', handleRejected);

        return () => {
            socket.off('request:statusUpdate', handleStatusUpdate);
            socket.off('request:accepted', handleAccepted);
            socket.off('request:rejected', handleRejected);
        };
    }, [activeRequest]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const res = await fetch(apiUrl('/api/requests'), {
                method: 'POST',
                headers: authHeaders(token),
                body: JSON.stringify({ patientName, illness, hospital, pickupLocation }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Request failed');

            setActiveRequest(data);
            setPatientName('');
            setIllness('');
            setHospital('');
            setPickupLocation('');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleNewRequest = () => {
        setActiveRequest(null);
    };

    const currentStep = activeRequest ? peopleStatusSteps.findIndex((s) => s.key === activeRequest.status) : -1;

    if (activeRequest && !['REJECTED'].includes(activeRequest.status)) {
        return (
            <div className="flex flex-col gap-6 motion-safe:animate-[peopleFade_0.3s_ease-out]">
                <header className="text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Emergency status</h1>
                    <p className="mt-1 text-sm font-medium text-text-secondary">Live updates for your ambulance request</p>
                </header>

                <div className="overflow-hidden rounded-3xl border border-border-base bg-bg-secondary shadow-sm ring-1 ring-slate-900/4">
                    <div className="bg-gradient-to-r from-rose-600 to-orange-500 px-6 py-5 text-white">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/80">Request ID</p>
                                <p className="mt-0.5 text-lg font-semibold tabular-nums">{activeRequest.requestId}</p>
                            </div>
                            <span className="shrink-0 rounded-full bg-bg-secondary/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                                {activeRequest.status}
                            </span>
                        </div>
                    </div>

                    <div className="border-b border-border-base px-6 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">Patient</p>
                                <p className="mt-0.5 text-sm font-semibold text-text-primary">{activeRequest.patientName}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">Emergency</p>
                                <p className="mt-0.5 text-sm font-semibold text-accent-red">{activeRequest.illness}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">Pickup</p>
                                <p className="mt-0.5 flex items-start gap-1.5 text-sm font-semibold text-text-primary">
                                    <PickupIcon className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" weight="duotone" aria-hidden />
                                    <span>{activeRequest.pickupLocation.replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, '')}</span>
                                </p>
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">Hospital</p>
                                <p className="mt-0.5 flex items-start gap-1.5 text-sm font-semibold text-text-primary">
                                    <HospitalIcon className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" weight="duotone" aria-hidden />
                                    <span>{activeRequest.hospital}</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {activeRequest.assignedAmbulance ? (
                        <div className="flex items-center gap-3 border-b border-emerald-100 bg-emerald-50 px-6 py-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200/80">
                                <AssignedAmbulanceIcon className="h-5 w-5" weight="fill" aria-hidden />
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">Assigned unit</p>
                                <p className="text-sm font-semibold text-emerald-900">{activeRequest.assignedAmbulance}</p>
                            </div>
                        </div>
                    ) : null}

                    <div className="px-6 py-6">
                        <div className="flex flex-col gap-0">
                            {peopleStatusSteps.map((step, index) => {
                                const StepIcon = step.Icon;
                                const isActive = index === currentStep;
                                const isCompleted = index < currentStep;

                                return (
                                    <div key={step.key} className="flex items-start gap-4">
                                        <div className="flex flex-col items-center">
                                            <div
                                                className={`flex h-10 w-10 items-center justify-center rounded-full text-lg transition-all ${
                                                    isCompleted
                                                        ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200/80'
                                                        : isActive
                                                          ? `${step.activeClass} ring-2 ring-white/40`
                                                          : 'bg-bg-elevated text-text-muted'
                                                }`}
                                            >
                                                {isCompleted ? (
                                                    <StepDoneIcon className="h-5 w-5" weight="bold" aria-hidden />
                                                ) : (
                                                    <StepIcon className="h-5 w-5" weight={isActive ? 'fill' : 'duotone'} aria-hidden />
                                                )}
                                            </div>
                                            {index < peopleStatusSteps.length - 1 ? (
                                                <div
                                                    className={`h-10 w-0.5 ${isCompleted ? 'bg-emerald-300' : 'bg-slate-200'}`}
                                                    aria-hidden
                                                />
                                            ) : null}
                                        </div>
                                        <div className="pt-1.5">
                                            <p
                                                className={`text-sm font-semibold ${
                                                    isActive ? 'text-text-primary' : isCompleted ? 'text-emerald-700' : 'text-text-muted'
                                                }`}
                                            >
                                                {step.label}
                                            </p>
                                            {isActive ? (
                                                <p className="mt-0.5 text-xs font-medium text-text-secondary">{step.hint}</p>
                                            ) : null}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {activeRequest.status === 'COMPLETED' ? (
                    <button
                        type="button"
                        onClick={handleNewRequest}
                        className="min-h-[52px] w-full rounded-2xl bg-slate-900 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 active:scale-[0.98] motion-safe:active:scale-[0.98]"
                    >
                        Make new request
                    </button>
                ) : null}

                <style
                    dangerouslySetInnerHTML={{
                        __html: `
                    @keyframes peopleFade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
                    @media (prefers-reduced-motion: reduce) {
                      @keyframes peopleFade { from { opacity: 0; } to { opacity: 1; } }
                    }
                `,
                    }}
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-5 sm:gap-6 motion-safe:animate-[peopleFade_0.3s_ease-out]">
            <header className="text-center px-1">
                <h1 className="text-[1.375rem] font-semibold leading-tight tracking-tight text-text-primary sm:text-2xl">
                    Request ambulance
                </h1>
                <p className="mx-auto mt-2 max-w-[20rem] text-sm font-medium leading-relaxed text-text-secondary">
                    Emergency help routed to available units
                </p>
            </header>

            <div className="flex justify-center">
                <div className="flex h-[5.5rem] w-[5.5rem] items-center justify-center rounded-[1.25rem] border border-accent-red/20 bg-gradient-to-b from-accent-red/10 to-accent-red/5 shadow-[0_8px_24px_rgba(225,29,72,0.12)] ring-1 ring-accent-red/20 sm:h-24 sm:w-24 sm:rounded-3xl">
                    <HeroAmbulanceIcon className="h-11 w-11 text-accent-red sm:h-12 sm:w-12" weight="duotone" aria-hidden />
                </div>
            </div>

            {activeRequest?.status === 'REJECTED' ? (
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-center ring-1 ring-rose-500/20" role="alert">
                    <p className="text-sm font-semibold text-rose-500">Your previous request was declined.</p>
                    <p className="mt-1 text-xs font-medium text-accent-red">Submit a new request below.</p>
                </div>
            ) : null}

            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 rounded-2xl border border-border-base bg-bg-secondary p-4 shadow-[0_8px_32px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] sm:gap-5 sm:rounded-3xl sm:p-6"
                noValidate
            >
                {error ? (
                    <div
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm font-medium text-rose-500 ring-1 ring-rose-500/20"
                        role="alert"
                    >
                        {error}
                    </div>
                ) : null}

                <div>
                    <FieldLabel spec={peopleFormLabels.pickup} htmlFor="people-pickup" />
                    <select
                        id="people-pickup"
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        required
                        aria-required="true"
                        className="min-h-[52px] w-full rounded-xl border border-border-base bg-bg-elevated p-3.5 text-base font-medium text-text-primary outline-none transition [-webkit-tap-highlight-color:transparent] focus:border-rose-400 focus:ring-2 focus:ring-accent-red/20 sm:min-h-[48px] sm:text-sm"
                    >
                        <option value="">Select patient location…</option>
                        {LOCATIONS.map((loc) => {
                            const cleanName = loc.name.replace(/ Hospital| Clinic| General| Emergency| Medical Hub/gi, '');
                            return (
                                <option key={loc.id} value={loc.name}>
                                    {cleanName}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div>
                    <FieldLabel spec={peopleFormLabels.hospital} htmlFor="people-hospital" />
                    <select
                        id="people-hospital"
                        value={hospital}
                        onChange={(e) => setHospital(e.target.value)}
                        required
                        aria-required="true"
                        className="min-h-[52px] w-full rounded-xl border border-border-base bg-bg-elevated p-3.5 text-base font-medium text-text-primary outline-none transition [-webkit-tap-highlight-color:transparent] focus:border-rose-400 focus:ring-2 focus:ring-accent-red/20 sm:min-h-[48px] sm:text-sm"
                    >
                        <option value="">Select hospital…</option>
                        {LOCATIONS.filter((loc) => loc.name !== pickupLocation).map((loc) => (
                            <option key={loc.id} value={loc.name}>
                                {loc.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <FieldLabel spec={peopleFormLabels.patientName} htmlFor="people-patient-name" />
                    <input
                        id="people-patient-name"
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        required
                        aria-required="true"
                        placeholder="Enter patient's full name"
                        autoComplete="name"
                        className="min-h-[52px] w-full rounded-xl border border-border-base bg-bg-elevated p-3.5 text-base font-medium text-text-primary outline-none transition placeholder:text-text-muted [-webkit-tap-highlight-color:transparent] focus:border-rose-400 focus:ring-2 focus:ring-accent-red/20 sm:min-h-[48px] sm:text-sm"
                    />
                </div>

                <div>
                    <FieldLabel spec={peopleFormLabels.illness} htmlFor="people-illness" />
                    <select
                        id="people-illness"
                        value={illness}
                        onChange={(e) => setIllness(e.target.value)}
                        required
                        aria-required="true"
                        className="min-h-[52px] w-full rounded-xl border border-border-base bg-bg-elevated p-3.5 text-base font-medium text-text-primary outline-none transition [-webkit-tap-highlight-color:transparent] focus:border-rose-400 focus:ring-2 focus:ring-accent-red/20 sm:min-h-[48px] sm:text-sm"
                    >
                        <option value="">Select emergency type…</option>
                        {peopleIllnessOptions.map((i) => (
                            <option key={i} value={i}>
                                {i}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={loading || !hospital || !pickupLocation || !patientName || !illness}
                    className="flex min-h-[54px] w-full touch-manipulation items-center justify-center gap-2 rounded-2xl bg-accent-red py-4 text-base font-semibold text-white shadow-md shadow-rose-600/25 transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-bg-elevated disabled:text-text-muted disabled:shadow-none motion-safe:active:scale-[0.98] sm:text-sm"
                >
                    {loading ? (
                        <>
                            <LoadingIcon className="h-5 w-5 motion-safe:animate-spin" weight="bold" aria-hidden />
                            Sending request…
                        </>
                    ) : (
                        <>
                            <SubmitIcon className="h-5 w-5" weight="fill" aria-hidden />
                            Request ambulance
                        </>
                    )}
                </button>
            </form>

            <p className="px-2 pb-1 text-center text-xs font-medium leading-relaxed text-text-muted">
                Your request goes to available ambulance crews. You will see live status updates on this screen.
            </p>

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @keyframes peopleFade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
                @media (prefers-reduced-motion: reduce) {
                  @keyframes peopleFade { from { opacity: 0; } to { opacity: 1; } }
                }
            `,
                }}
            />
        </div>
    );
};

export default PeopleDashboard;

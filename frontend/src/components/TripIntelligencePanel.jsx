import React from 'react';
import { Ambulance, Circle, MapPin } from '@phosphor-icons/react';
import { tripStatusUi, tripTrafficDotClass } from '../config/tripIntelligencePanelPage';

const TripIntelligencePanel = ({
    distance = "0 km",
    eta = "--",
    signalsCleared = 0,
    totalSignals = 0,
    avgSpeed = "0 km/h",
    status = "Awaiting Dispatch",
    location = "Standby Location",
    trafficDensity = "LOW",
    progress = 0,
    startLocName = "",
    endLocName = ""
}) => {
    const statusConfig = tripStatusUi[status] || tripStatusUi['Awaiting Dispatch'];
    const trafficDotClass = tripTrafficDotClass[trafficDensity] || tripTrafficDotClass.default;

    const getTrafficDensityColor = (density) => {
        switch (density) {
            case 'HIGH': return 'bg-rose-50 text-rose-800 ring-1 ring-rose-100';
            case 'MEDIUM': return 'bg-amber-50 text-amber-800 ring-1 ring-amber-100';
            case 'LOW': return 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100';
            default: return 'bg-bg-elevated text-slate-700 ring-1 ring-slate-100';
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex h-auto flex-col items-center justify-between gap-6 rounded-3xl border border-border-base bg-card p-6 shadow-modern md:h-24 md:flex-row md:gap-0">
                <div className="flex flex-1 flex-col items-center justify-center md:items-start">
                    <span className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">Route Distance</span>
                    <span className="text-3xl font-bold tracking-tight text-text-primary">{distance}</span>
                </div>

                <div className="h-px w-full bg-slate-200 md:h-12 md:w-px"></div>

                <div className="flex flex-1 flex-col items-center justify-center md:items-start md:pl-8">
                    <span className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">Estimated ETA</span>
                    <span className="text-3xl font-bold tracking-tight text-text-primary">{eta}</span>
                </div>

                <div className="h-px w-full bg-slate-200 md:h-12 md:w-px"></div>

                <div className="flex flex-1 flex-col items-center justify-center md:items-start md:pl-8">
                    <span className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">Signals Cleared</span>
                    <div className="flex items-center gap-2">
                        <span className="text-3xl font-bold tracking-tight text-signal-green">{totalSignals > 0 ? `${signalsCleared} / ${totalSignals}` : signalsCleared}</span>
                        {signalsCleared > 0 && status !== 'Arrived' && (
                            <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-signal-green shadow-[0_0_8px_rgba(52,199,89,0.6)] motion-reduce:animate-none"></div>
                        )}
                    </div>
                </div>

                <div className="h-px w-full bg-slate-200 md:h-12 md:w-px"></div>

                <div className="flex flex-1 flex-col items-center justify-center md:items-start md:pl-8">
                    <span className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">Avg Speed</span>
                    <span className="text-3xl font-bold tracking-tight text-text-primary">{avgSpeed}</span>
                </div>
            </div>

            <div className="relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-x-slate-100/50 border-b-slate-100/50 border-t-[3px] border-t-sky-500 bg-bg-secondary p-5 shadow-modern">
                <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                    <div className="flex items-center gap-3">
                        <Circle className={`h-4 w-4 ${statusConfig.dotClass}`} weight="fill" aria-hidden />
                        <span className="text-sm font-bold uppercase tracking-wider text-slate-700">Mission Status: <span className={`ml-1 ${statusConfig.textColor}`}>{status}</span></span>
                        {statusConfig.pulse && (
                            <div className={`h-3 w-3 rounded-full ${statusConfig.dotClass.replace('text-', 'bg-')} animate-pulse shadow-sm motion-reduce:animate-none`}></div>
                        )}
                    </div>

                    <div className="hidden h-8 w-px bg-slate-200 md:block"></div>

                    <div className="flex w-full items-center gap-2 overflow-hidden md:w-auto">
                        <MapPin className="h-5 w-5 shrink-0 text-text-muted" weight="duotone" aria-hidden />
                        <span className="truncate text-sm font-semibold text-text-secondary">{location}</span>
                    </div>

                    <div className="hidden h-8 w-px bg-slate-200 md:block"></div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Traffic ahead:</span>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${getTrafficDensityColor(trafficDensity)}`}>
                            <Circle className={`h-2.5 w-2.5 ${trafficDotClass}`} weight="fill" aria-hidden />
                            {trafficDensity}
                        </span>
                    </div>
                </div>

                {(status === 'En Route' || status === 'Green Corridor Active' || status === 'Arrived') && (
                    <div className="relative mt-2 flex w-full flex-col gap-2">
                        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-text-secondary">
                            <span>{startLocName || 'Hospital'}</span>
                            <span className="text-sky-600">Route Progress: {Math.round(progress)}%</span>
                            <span>{endLocName || 'Target'}</span>
                        </div>
                        <div className="relative flex h-2 w-full overflow-hidden rounded-full bg-bg-elevated">
                            <div
                                className={`h-full transition-all duration-300 motion-reduce:transition-none ${status === 'Arrived' ? 'bg-violet-500' : 'glow-pulse bg-gradient-to-r from-emerald-400 to-emerald-500'}`}
                                style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
                            ></div>
                        </div>
                        {status !== 'Arrived' && (
                            <div
                                className="absolute top-6 z-10 -translate-x-1/2 transition-all duration-300 motion-reduce:transition-none"
                                style={{ left: `${Math.min(Math.max(progress, 0), 100)}%` }}
                            >
                                <Ambulance className="h-6 w-6 text-emerald-600 drop-shadow-sm" weight="duotone" aria-hidden />
                            </div>
                        )}
                    </div>
                )}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .glow-pulse {
                    box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
                    animation: progressPulse 2s infinite;
                }
                @media (prefers-reduced-motion: reduce) {
                    .glow-pulse { animation: none; }
                }
                @keyframes progressPulse {
                    0% { opacity: 0.8; }
                    50% { opacity: 1; }
                    100% { opacity: 0.8; }
                }
            `}} />
        </div>
    );
};

export default TripIntelligencePanel;

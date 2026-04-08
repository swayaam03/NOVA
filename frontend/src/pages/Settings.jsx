import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TopBar from '../components/TopBar';
import { apiUrl } from '../services/api';
import { settingsSectionHeaders, settingsPageIcons } from '../config/settingsPage';

const SectionHeader = ({ spec }) => {
    const Icon = spec.Icon;
    return (
        <h3 className="mb-5 flex items-center gap-3 border-b border-border-base pb-4 text-lg font-semibold text-text-primary">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${spec.iconWrap}`}>
                <Icon className="h-5 w-5" weight="duotone" aria-hidden />
            </span>
            {spec.title}
        </h3>
    );
};

const Settings = () => {
    const [systemConfig, setSystemConfig] = useState({
        signalTimingMode: 'auto',
        defaultCycleDuration: 60,
        aiOptimization: true,
    });

    const [trafficControl, setTrafficControl] = useState({
        congestionThreshold: 'medium',
        maxGreenDuration: 120,
        emergencyOverride: true,
    });

    const [corridorSettings, setCorridorSettings] = useState({
        autoGreenCorridor: true,
        activationDelay: 5,
        ambulancePriority: 'critical',
    });

    const [dataAnalytics, setDataAnalytics] = useState({
        refreshInterval: 30,
        loggingLevel: 'detailed',
        storeHistoricalData: true,
    });

    const [alerts, setAlerts] = useState({
        emergencyAlerts: true,
        systemWarnings: true,
        trafficOverload: false,
    });

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccessMsj, setShowSuccessMsj] = useState(false);

    const SaveIdleIcon = settingsPageIcons.saveIdle;
    const SaveBusyIcon = settingsPageIcons.saveBusy;
    const SuccessIcon = settingsPageIcons.success;

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await axios.get(apiUrl('/api/admin/settings'));
                const data = res.data;
                if (data) {
                    setSystemConfig({
                        signalTimingMode: data.signalTimingMode || 'auto',
                        defaultCycleDuration: data.defaultCycle || 60,
                        aiOptimization: data.aiOptimization ?? true,
                    });
                    setTrafficControl({
                        congestionThreshold: data.congestionThreshold || 'medium',
                        maxGreenDuration: data.maxGreenDuration || 120,
                        emergencyOverride: data.emergencyOverride ?? true,
                    });
                    setCorridorSettings({
                        autoGreenCorridor: data.autoGreenCorridor ?? true,
                        activationDelay: data.activationDelay || 5,
                        ambulancePriority: data.ambulancePriority || 'high',
                    });
                    setDataAnalytics({
                        refreshInterval: data.refreshInterval || 30,
                        loggingLevel: data.loggingLevel || 'detailed',
                        storeHistoricalData: data.storeHistory ?? true,
                    });
                }
            } catch (error) {
                console.error('Error fetching admin settings:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchSettings();
    }, []);

    useEffect(() => {
        if (!showSuccessMsj) return undefined;
        const t = setTimeout(() => setShowSuccessMsj(false), 3200);
        return () => clearTimeout(t);
    }, [showSuccessMsj]);

    const handleSave = async () => {
        setIsSaving(true);
        const payload = {
            signalTimingMode: systemConfig.signalTimingMode,
            defaultCycle: systemConfig.defaultCycleDuration,
            aiOptimization: systemConfig.aiOptimization,
            congestionThreshold: trafficControl.congestionThreshold,
            maxGreenDuration: trafficControl.maxGreenDuration,
            emergencyOverride: trafficControl.emergencyOverride,
            autoGreenCorridor: corridorSettings.autoGreenCorridor,
            activationDelay: corridorSettings.activationDelay,
            ambulancePriority: corridorSettings.ambulancePriority,
            refreshInterval: dataAnalytics.refreshInterval,
            loggingLevel: dataAnalytics.loggingLevel,
            storeHistory: dataAnalytics.storeHistoricalData,
        };

        try {
            const res = await axios.post(apiUrl('/api/admin/settings'), payload);
            if (res.status === 200 || res.status === 201) {
                setShowSuccessMsj(true);
            }
        } catch (error) {
            console.error('Error saving admin settings:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const toggleClass =
        'relative inline-flex shrink-0 cursor-pointer items-center focus-within:outline-none focus-within:ring-2 focus-within:ring-sky-500 focus-within:ring-offset-2 rounded-full';

    const toggleTrack =
        'peer h-6 w-11 rounded-full bg-slate-300 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-slate-300 after:bg-bg-secondary after:transition-all peer-checked:bg-sky-600 peer-checked:after:translate-x-full peer-checked:after:border-white';

    return (
        <>
            <div className="relative z-[9999] mb-2">
                <TopBar />
            </div>

            <div className="relative flex flex-1 flex-col gap-8 pb-20">
                {isLoading ? (
                    <div className="absolute inset-0 z-50 flex items-center justify-center rounded-2xl bg-bg-secondary/85 backdrop-blur-sm">
                        <div className="flex flex-col items-center gap-3">
                            <SaveBusyIcon
                                className="h-11 w-11 motion-safe:animate-spin text-sky-600"
                                weight="bold"
                                aria-hidden
                            />
                            <span className="text-sm font-medium text-slate-700">Loading configuration…</span>
                            <span className="sr-only">Loading</span>
                        </div>
                    </div>
                ) : null}

                <header className="flex flex-col gap-4 border-b border-border-base pb-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Admin control panel</h1>
                        <p className="mt-1 max-w-xl text-sm leading-relaxed text-text-secondary">
                            Signal timing, corridor behavior, traffic thresholds, and analytics retention.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={isSaving}
                        className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-8 py-3 text-sm font-semibold text-white shadow-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 active:scale-[0.98] ${
                            isSaving ? 'cursor-not-allowed bg-slate-400' : 'bg-sky-600 hover:bg-sky-700 hover:shadow-lg'
                        }`}
                    >
                        {isSaving ? (
                            <>
                                <SaveBusyIcon className="h-5 w-5 motion-safe:animate-spin" weight="bold" aria-hidden />
                                Saving…
                            </>
                        ) : (
                            <>
                                <SaveIdleIcon className="h-5 w-5" weight="duotone" aria-hidden />
                                Save configuration
                            </>
                        )}
                    </button>
                </header>

                {showSuccessMsj ? (
                    <div
                        role="status"
                        aria-live="polite"
                        className="flex items-center gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-emerald-900 shadow-sm motion-safe:animate-[settingsToast_0.28s_ease-out]"
                    >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                            <SuccessIcon className="h-5 w-5" weight="bold" aria-hidden />
                        </span>
                        <span className="text-sm font-medium">Settings saved successfully.</span>
                    </div>
                ) : null}

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                    <div className="flex flex-col gap-6">
                        <div className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                            <SectionHeader spec={settingsSectionHeaders.system} />

                            <div className="flex flex-col gap-2">
                                <label htmlFor="signal-mode" className="ml-1 text-sm font-medium text-slate-700">
                                    Signal timing mode
                                </label>
                                <select
                                    id="signal-mode"
                                    value={systemConfig.signalTimingMode}
                                    onChange={(e) => setSystemConfig({ ...systemConfig, signalTimingMode: e.target.value })}
                                    className="min-h-[48px] w-full rounded-xl border border-border-base bg-bg-elevated p-3 text-sm font-medium text-text-primary outline-none transition focus:border-sky-400 focus:bg-bg-secondary focus:ring-2 focus:ring-sky-500/20"
                                >
                                    <option value="auto">Auto (AI controlled)</option>
                                    <option value="manual">Manual override</option>
                                </select>
                            </div>

                            <div className="mt-4 flex flex-col gap-2">
                                <label htmlFor="cycle-duration" className="ml-1 text-sm font-medium text-slate-700">
                                    Default signal cycle (sec)
                                </label>
                                <input
                                    id="cycle-duration"
                                    type="number"
                                    value={systemConfig.defaultCycleDuration}
                                    onChange={(e) => setSystemConfig({ ...systemConfig, defaultCycleDuration: e.target.value })}
                                    className="min-h-[48px] w-full rounded-xl border border-border-base bg-bg-elevated p-3 text-sm font-medium text-text-primary outline-none transition focus:border-sky-400 focus:bg-bg-secondary focus:ring-2 focus:ring-sky-500/20"
                                />
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-border-base bg-bg-elevated p-4">
                                <div className="min-w-0 pr-2">
                                    <span className="text-sm font-semibold text-text-primary">AI optimization</span>
                                    <p className="mt-1 text-xs font-medium leading-relaxed text-text-secondary">
                                        Adaptive signal timing from live analytics.
                                    </p>
                                </div>
                                <label className={toggleClass}>
                                    <input
                                        type="checkbox"
                                        className="peer sr-only"
                                        checked={systemConfig.aiOptimization}
                                        onChange={() =>
                                            setSystemConfig((prev) => ({ ...prev, aiOptimization: !prev.aiOptimization }))
                                        }
                                    />
                                    <span className={toggleTrack} aria-hidden />
                                </label>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                            <SectionHeader spec={settingsSectionHeaders.corridor} />

                            <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-base bg-bg-elevated p-4">
                                <div className="min-w-0 pr-2">
                                    <span className="text-sm font-semibold text-text-primary">Auto green corridor</span>
                                    <p className="mt-1 text-xs font-medium leading-relaxed text-text-secondary">
                                        Trigger corridors when emergencies are detected.
                                    </p>
                                </div>
                                <label className={toggleClass}>
                                    <input
                                        type="checkbox"
                                        className="peer sr-only"
                                        checked={corridorSettings.autoGreenCorridor}
                                        onChange={() =>
                                            setCorridorSettings((prev) => ({
                                                ...prev,
                                                autoGreenCorridor: !prev.autoGreenCorridor,
                                            }))
                                        }
                                    />
                                    <span className={toggleTrack} aria-hidden />
                                </label>
                            </div>

                            <div className="mt-4 flex flex-col gap-2">
                                <label htmlFor="activation-delay" className="ml-1 text-sm font-medium text-slate-700">
                                    Corridor activation delay (seconds)
                                </label>
                                <input
                                    id="activation-delay"
                                    type="number"
                                    value={corridorSettings.activationDelay}
                                    onChange={(e) => setCorridorSettings({ ...corridorSettings, activationDelay: e.target.value })}
                                    className="min-h-[48px] w-full rounded-xl border border-border-base bg-bg-elevated p-3 text-sm font-medium text-text-primary outline-none transition focus:border-sky-400 focus:bg-bg-secondary focus:ring-2 focus:ring-sky-500/20"
                                />
                            </div>

                            <div className="mt-4 flex flex-col gap-2">
                                <label htmlFor="amb-priority" className="ml-1 text-sm font-medium text-slate-700">
                                    Ambulance priority level
                                </label>
                                <select
                                    id="amb-priority"
                                    value={corridorSettings.ambulancePriority}
                                    onChange={(e) => setCorridorSettings({ ...corridorSettings, ambulancePriority: e.target.value })}
                                    className="min-h-[48px] w-full rounded-xl border border-border-base bg-bg-elevated p-3 text-sm font-medium text-text-primary outline-none transition focus:border-sky-400 focus:bg-bg-secondary focus:ring-2 focus:ring-sky-500/20"
                                >
                                    <option value="high">High (standard emergency)</option>
                                    <option value="critical">Critical (immediate override)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-6">
                        <div className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                            <SectionHeader spec={settingsSectionHeaders.traffic} />

                            <div className="flex flex-col gap-2">
                                <label htmlFor="congestion" className="ml-1 text-sm font-medium text-slate-700">
                                    Congestion threshold
                                </label>
                                <select
                                    id="congestion"
                                    value={trafficControl.congestionThreshold}
                                    onChange={(e) => setTrafficControl({ ...trafficControl, congestionThreshold: e.target.value })}
                                    className="min-h-[48px] w-full rounded-xl border border-border-base bg-bg-elevated p-3 text-sm font-medium text-text-primary outline-none transition focus:border-sky-400 focus:bg-bg-secondary focus:ring-2 focus:ring-sky-500/20"
                                >
                                    <option value="low">Low (standard)</option>
                                    <option value="medium">Medium (moderate traffic)</option>
                                    <option value="high">High (heavy traffic)</option>
                                </select>
                            </div>

                            <div className="mt-4 flex flex-col gap-2">
                                <label htmlFor="max-green" className="ml-1 text-sm font-medium text-slate-700">
                                    Max green duration per signal (sec)
                                </label>
                                <input
                                    id="max-green"
                                    type="number"
                                    value={trafficControl.maxGreenDuration}
                                    onChange={(e) => setTrafficControl({ ...trafficControl, maxGreenDuration: e.target.value })}
                                    className="min-h-[48px] w-full rounded-xl border border-border-base bg-bg-elevated p-3 text-sm font-medium text-text-primary outline-none transition focus:border-sky-400 focus:bg-bg-secondary focus:ring-2 focus:ring-sky-500/20"
                                />
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-border-base bg-bg-elevated p-4">
                                <div className="min-w-0 pr-2">
                                    <span className="text-sm font-semibold text-text-primary">Emergency override mode</span>
                                    <p className="mt-1 text-xs font-medium leading-relaxed text-text-secondary">
                                        Allow traffic police to override signals manually.
                                    </p>
                                </div>
                                <label className={toggleClass}>
                                    <input
                                        type="checkbox"
                                        className="peer sr-only"
                                        checked={trafficControl.emergencyOverride}
                                        onChange={() =>
                                            setTrafficControl((prev) => ({
                                                ...prev,
                                                emergencyOverride: !prev.emergencyOverride,
                                            }))
                                        }
                                    />
                                    <span className={toggleTrack} aria-hidden />
                                </label>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                            <SectionHeader spec={settingsSectionHeaders.data} />

                            <div className="flex flex-col gap-2">
                                <label htmlFor="refresh" className="ml-1 text-sm font-medium text-slate-700">
                                    Data refresh interval (sec)
                                </label>
                                <input
                                    id="refresh"
                                    type="number"
                                    value={dataAnalytics.refreshInterval}
                                    onChange={(e) => setDataAnalytics({ ...dataAnalytics, refreshInterval: e.target.value })}
                                    className="min-h-[48px] w-full rounded-xl border border-border-base bg-bg-elevated p-3 text-sm font-medium text-text-primary outline-none transition focus:border-sky-400 focus:bg-bg-secondary focus:ring-2 focus:ring-sky-500/20"
                                />
                            </div>

                            <div className="mt-4 flex flex-col gap-2">
                                <label htmlFor="logging" className="ml-1 text-sm font-medium text-slate-700">
                                    Logging level
                                </label>
                                <select
                                    id="logging"
                                    value={dataAnalytics.loggingLevel}
                                    onChange={(e) => setDataAnalytics({ ...dataAnalytics, loggingLevel: e.target.value })}
                                    className="min-h-[48px] w-full rounded-xl border border-border-base bg-bg-elevated p-3 text-sm font-medium text-text-primary outline-none transition focus:border-sky-400 focus:bg-bg-secondary focus:ring-2 focus:ring-sky-500/20"
                                >
                                    <option value="basic">Basic</option>
                                    <option value="detailed">Detailed (debug)</option>
                                </select>
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-border-base bg-bg-elevated p-4">
                                <div className="min-w-0 pr-2">
                                    <span className="text-sm font-semibold text-text-primary">Store historical data</span>
                                    <p className="mt-1 text-xs font-medium leading-relaxed text-text-secondary">
                                        Retain logs and metrics for analytics.
                                    </p>
                                </div>
                                <label className={toggleClass}>
                                    <input
                                        type="checkbox"
                                        className="peer sr-only"
                                        checked={dataAnalytics.storeHistoricalData}
                                        onChange={() =>
                                            setDataAnalytics((prev) => ({
                                                ...prev,
                                                storeHistoricalData: !prev.storeHistoricalData,
                                            }))
                                        }
                                    />
                                    <span className={toggleTrack} aria-hidden />
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                    <SectionHeader spec={settingsSectionHeaders.alerts} />

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-base bg-bg-elevated p-4">
                            <div className="min-w-0 pr-2">
                                <span className="text-sm font-semibold text-text-primary">Emergency alerts</span>
                                <p className="mt-1 text-xs font-medium text-text-secondary">Critical emergency notifications.</p>
                            </div>
                            <label className={toggleClass}>
                                <input
                                    type="checkbox"
                                    className="peer sr-only"
                                    checked={alerts.emergencyAlerts}
                                    onChange={() => setAlerts((prev) => ({ ...prev, emergencyAlerts: !prev.emergencyAlerts }))}
                                />
                                <span className={toggleTrack} aria-hidden />
                            </label>
                        </div>

                        <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-base bg-bg-elevated p-4">
                            <div className="min-w-0 pr-2">
                                <span className="text-sm font-semibold text-text-primary">System warnings</span>
                                <p className="mt-1 text-xs font-medium text-text-secondary">Errors, camera loss, and faults.</p>
                            </div>
                            <label className={toggleClass}>
                                <input
                                    type="checkbox"
                                    className="peer sr-only"
                                    checked={alerts.systemWarnings}
                                    onChange={() => setAlerts((prev) => ({ ...prev, systemWarnings: !prev.systemWarnings }))}
                                />
                                <span className={toggleTrack} aria-hidden />
                            </label>
                        </div>

                        <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-base bg-bg-elevated p-4">
                            <div className="min-w-0 pr-2">
                                <span className="text-sm font-semibold text-text-primary">Traffic overload</span>
                                <p className="mt-1 text-xs font-medium text-text-secondary">When congestion exceeds thresholds.</p>
                            </div>
                            <label className={toggleClass}>
                                <input
                                    type="checkbox"
                                    className="peer sr-only"
                                    checked={alerts.trafficOverload}
                                    onChange={() => setAlerts((prev) => ({ ...prev, trafficOverload: !prev.trafficOverload }))}
                                />
                                <span className={toggleTrack} aria-hidden />
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @keyframes settingsToast { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
                @media (prefers-reduced-motion: reduce) {
                  @keyframes settingsToast { from { opacity: 0; } to { opacity: 1; } }
                }
            `,
                }}
            />
        </>
    );
};

export default Settings;

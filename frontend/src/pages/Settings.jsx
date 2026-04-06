import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TopBar from '../components/TopBar';
import { apiUrl } from '../services/api';


const Settings = () => {
    // Form States
    const [systemConfig, setSystemConfig] = useState({
        signalTimingMode: 'auto',
        defaultCycleDuration: 60,
        aiOptimization: true
    });

    const [trafficControl, setTrafficControl] = useState({
        congestionThreshold: 'medium',
        maxGreenDuration: 120,
        emergencyOverride: true
    });

    const [corridorSettings, setCorridorSettings] = useState({
        autoGreenCorridor: true,
        activationDelay: 5,
        ambulancePriority: 'critical'
    });

    const [dataAnalytics, setDataAnalytics] = useState({
        refreshInterval: 30,
        loggingLevel: 'detailed',
        storeHistoricalData: true
    });

    const [alerts, setAlerts] = useState({
        emergencyAlerts: true,
        systemWarnings: true,
        trafficOverload: false
    });

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccessMsj, setShowSuccessMsj] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await axios.get(apiUrl('/api/admin/settings'));
                const data = res.data;
                if (data) {
                    setSystemConfig({
                        signalTimingMode: data.signalTimingMode || 'auto',
                        defaultCycleDuration: data.defaultCycle || 60,
                        aiOptimization: data.aiOptimization ?? true
                    });
                    setTrafficControl({
                        congestionThreshold: data.congestionThreshold || 'medium',
                        maxGreenDuration: data.maxGreenDuration || 120,
                        emergencyOverride: data.emergencyOverride ?? true
                    });
                    setCorridorSettings({
                        autoGreenCorridor: data.autoGreenCorridor ?? true,
                        activationDelay: data.activationDelay || 5,
                        ambulancePriority: data.ambulancePriority || 'high'
                    });
                    setDataAnalytics({
                        refreshInterval: data.refreshInterval || 30,
                        loggingLevel: data.loggingLevel || 'detailed',
                        storeHistoricalData: data.storeHistory ?? true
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
            storeHistory: dataAnalytics.storeHistoricalData
        };

        try {
            const res = await axios.post(apiUrl('/api/admin/settings'), payload);
            if (res.status === 200 || res.status === 201) {
                setShowSuccessMsj(true);
                setTimeout(() => setShowSuccessMsj(false), 3000);
            }
        } catch (error) {
            console.error('Error saving admin settings:', error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>

            {/* Header Section */}
            <div className="relative z-[9999] mb-4">
                <TopBar />
            </div>

            <div className="flex-1 flex flex-col gap-6 pb-20">

                {isLoading && (
                    <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-3xl">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                            <span className="font-bold text-gray-700">Loading Configuration...</span>
                        </div>
                    </div>
                )}

                {/* Header Row */}
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Admin Control Panel</h1>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className={`px-8 py-3 rounded-xl font-bold text-white transition-all shadow-md active:scale-95 flex items-center gap-2 ${isSaving ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'}`}
                    >
                        {isSaving ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Save Configuration
                            </>
                        )}
                    </button>
                </div>

                {/* Success Toast */}
                {showSuccessMsj && (
                    <div className="bg-green-100 border border-green-200 text-green-700 px-4 py-3 rounded-xl shadow-sm flex items-center gap-3 animate-fade-in-up">
                        <span className="text-xl">✅</span>
                        <span className="font-semibold text-sm">Settings saved successfully.</span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

                    {/* Left Column Container */}
                    <div className="flex flex-col gap-6">
                        
                        {/* 1. System Configuration */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col gap-5 backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 flex items-center gap-2">
                                <span className="text-xl">⚙️</span> Core System Settings
                            </h3>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Signal Timing Mode</label>
                                <select
                                    value={systemConfig.signalTimingMode}
                                    onChange={e => setSystemConfig({ ...systemConfig, signalTimingMode: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                >
                                    <option value="auto">Auto (AI Controlled)</option>
                                    <option value="manual">Manual Override</option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Default Signal Cycle Duration (sec)</label>
                                <input
                                    type="number"
                                    value={systemConfig.defaultCycleDuration}
                                    onChange={e => setSystemConfig({ ...systemConfig, defaultCycleDuration: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 mt-2">
                                <div className="flex flex-col pr-4">
                                    <span className="font-bold text-gray-900 text-sm">AI Optimization</span>
                                    <span className="text-xs font-medium text-gray-500 mt-1">Enable live AI analytics for adaptive traffic lights.</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={systemConfig.aiOptimization}
                                        onChange={() => setSystemConfig(prev => ({ ...prev, aiOptimization: !prev.aiOptimization }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>
                        </div>

                        {/* 3. Emergency Corridor Settings */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col gap-5 backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 flex items-center gap-2">
                                <span className="text-xl">🚑</span> Emergency Corridor Settings
                            </h3>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <div className="flex flex-col pr-4">
                                    <span className="font-bold text-gray-900 text-sm">Auto Green Corridor</span>
                                    <span className="text-xs font-medium text-gray-500 mt-1">Automatically trigger green corridors for detected emergencies.</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={corridorSettings.autoGreenCorridor}
                                        onChange={() => setCorridorSettings(prev => ({ ...prev, autoGreenCorridor: !prev.autoGreenCorridor }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>

                            <div className="flex flex-col gap-1.5 mt-2">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Corridor Activation Delay (seconds)</label>
                                <input
                                    type="number"
                                    value={corridorSettings.activationDelay}
                                    onChange={e => setCorridorSettings({ ...corridorSettings, activationDelay: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Ambulance Priority Level</label>
                                <select
                                    value={corridorSettings.ambulancePriority}
                                    onChange={e => setCorridorSettings({ ...corridorSettings, ambulancePriority: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                >
                                    <option value="high">High (Standard Emergency)</option>
                                    <option value="critical">Critical (Immediate Override)</option>
                                </select>
                            </div>
                        </div>

                    </div>

                    {/* Right Column Container */}
                    <div className="flex flex-col gap-6">
                        
                        {/* 2. Traffic Control Settings */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col gap-5 backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 flex items-center gap-2">
                                <span className="text-xl">🚦</span> Traffic Control Settings
                            </h3>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Congestion Threshold</label>
                                <select
                                    value={trafficControl.congestionThreshold}
                                    onChange={e => setTrafficControl({ ...trafficControl, congestionThreshold: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                >
                                    <option value="low">Low (Standard)</option>
                                    <option value="medium">Medium (Moderate Traffic)</option>
                                    <option value="high">High (Heavy Traffic)</option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-1.5 mt-2">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Max Green Duration per Signal (sec)</label>
                                <input
                                    type="number"
                                    value={trafficControl.maxGreenDuration}
                                    onChange={e => setTrafficControl({ ...trafficControl, maxGreenDuration: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 mt-2">
                                <div className="flex flex-col pr-4">
                                    <span className="font-bold text-gray-900 text-sm">Emergency Override Mode</span>
                                    <span className="text-xs font-medium text-gray-500 mt-1">Allow traffic police to manually override signals.</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={trafficControl.emergencyOverride}
                                        onChange={() => setTrafficControl(prev => ({ ...prev, emergencyOverride: !prev.emergencyOverride }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>
                        </div>

                        {/* 4. Data & Analytics Settings */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col gap-5 backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 flex items-center gap-2">
                                <span className="text-xl">📊</span> Data & Analytics Settings
                            </h3>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Data Refresh Interval (sec)</label>
                                <input
                                    type="number"
                                    value={dataAnalytics.refreshInterval}
                                    onChange={e => setDataAnalytics({ ...dataAnalytics, refreshInterval: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5 mt-2">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Logging Level</label>
                                <select
                                    value={dataAnalytics.loggingLevel}
                                    onChange={e => setDataAnalytics({ ...dataAnalytics, loggingLevel: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                >
                                    <option value="basic">Basic (Standard Logs)</option>
                                    <option value="detailed">Detailed (Debug Logs)</option>
                                </select>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 mt-2">
                                <div className="flex flex-col pr-4">
                                    <span className="font-bold text-gray-900 text-sm">Store Historical Data</span>
                                    <span className="text-xs font-medium text-gray-500 mt-1">Retain logs and traffic metric history for analytics.</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={dataAnalytics.storeHistoricalData}
                                        onChange={() => setDataAnalytics(prev => ({ ...prev, storeHistoricalData: !prev.storeHistoricalData }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>
                        </div>

                    </div>
                </div>

                {/* 5. Notification Alerts (Full width across bottom layout) */}
                <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col gap-5 backdrop-blur-sm">
                    <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 flex items-center gap-2">
                        <span className="text-xl">🔔</span> Notification Settings
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* Toggle 1 */}
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                            <div className="flex flex-col pr-4">
                                <span className="font-bold text-gray-900 text-sm">Emergency Alerts</span>
                                <span className="text-xs font-medium text-gray-500 mt-1">Receive push notifications for critical emergencies.</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={alerts.emergencyAlerts}
                                    onChange={() => setAlerts(prev => ({ ...prev, emergencyAlerts: !prev.emergencyAlerts }))}
                                />
                                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>

                        {/* Toggle 2 */}
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                            <div className="flex flex-col pr-4">
                                <span className="font-bold text-gray-900 text-sm">System Warnings</span>
                                <span className="text-xs font-medium text-gray-500 mt-1">Alerts on system errors, camera disconnects, etc.</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={alerts.systemWarnings}
                                    onChange={() => setAlerts(prev => ({ ...prev, systemWarnings: !prev.systemWarnings }))}
                                />
                                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>

                        {/* Toggle 3 */}
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                            <div className="flex flex-col pr-4">
                                <span className="font-bold text-gray-900 text-sm">Traffic Overload Alerts</span>
                                <span className="text-xs font-medium text-gray-500 mt-1">Notifications when congestion thresholds are exceeded.</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={alerts.trafficOverload}
                                    onChange={() => setAlerts(prev => ({ ...prev, trafficOverload: !prev.trafficOverload }))}
                                />
                                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>

                    </div>
                </div> {/* End Notifications */}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(15px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fade-in-up {
                    animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
                `}} />
        </>
    );
};

export default Settings;

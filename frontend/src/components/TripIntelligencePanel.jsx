import React from 'react';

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
    // Dynamic styles based on status
    const getStatusConfig = (status) => {
        switch (status) {
            case 'Awaiting Dispatch': return { color: 'bg-gray-400', textColor: 'text-gray-500', icon: '⚪' };
            case 'Preparing Route...': return { color: 'bg-yellow-500', textColor: 'text-yellow-600', icon: '🟡' };
            case 'En Route': return { color: 'bg-blue-500', textColor: 'text-blue-600', icon: '🔵', pulse: true };
            case 'Green Corridor Active': return { color: 'bg-green-500', textColor: 'text-green-600', icon: '🟢', pulse: true };
            case 'Arrived': return { color: 'bg-purple-500', textColor: 'text-purple-600', icon: '🟣' };
            default: return { color: 'bg-gray-400', textColor: 'text-gray-500', icon: '⚪' };
        }
    };

    const statusConfig = getStatusConfig(status);

    const getTrafficDensityColor = (density) => {
        switch (density) {
            case 'HIGH': return 'bg-red-100 text-red-700';
            case 'MEDIUM': return 'bg-yellow-100 text-yellow-700';
            case 'LOW': return 'bg-green-100 text-green-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getTrafficDensityEmoji = (density) => {
        switch (density) {
            case 'HIGH': return '🔴';
            case 'MEDIUM': return '🟡';
            case 'LOW': return '🟢';
            default: return '⚪';
        }
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Trip Intelligence Metrics */}
            <div className="rounded-3xl bg-card shadow-modern p-6 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0 h-auto md:h-24 border border-gray-100/50">
                <div className="flex flex-col items-center md:items-start justify-center flex-1">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Route Distance</span>
                    <span className="text-3xl font-bold text-gray-900 tracking-tight">{distance}</span>
                </div>

                <div className="w-full md:w-px h-px md:h-12 bg-gray-200"></div>

                <div className="flex flex-col items-center md:items-start justify-center flex-1 md:pl-8">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Estimated ETA</span>
                    <span className="text-3xl font-bold text-gray-900 tracking-tight">{eta}</span>
                </div>

                <div className="w-full md:w-px h-px md:h-12 bg-gray-200"></div>

                <div className="flex flex-col items-center md:items-start justify-center flex-1 md:pl-8">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Signals Cleared</span>
                    <div className="flex items-center gap-2">
                        <span className="text-3xl font-bold text-signal-green tracking-tight">{totalSignals > 0 ? `${signalsCleared} / ${totalSignals}` : signalsCleared}</span>
                        {signalsCleared > 0 && status !== 'Arrived' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-green shadow-[0_0_8px_rgba(52,199,89,0.6)] animate-pulse"></div>
                        )}
                    </div>
                </div>

                <div className="w-full md:w-px h-px md:h-12 bg-gray-200"></div>

                <div className="flex flex-col items-center md:items-start justify-center flex-1 md:pl-8">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Avg Speed</span>
                    <span className="text-3xl font-bold text-gray-900 tracking-tight">{avgSpeed}</span>
                </div>
            </div>

            {/* Mission Telemetry & Progress */}
            <div className="rounded-3xl bg-white shadow-modern p-5 flex flex-col gap-4 border border-t-[3px] border-t-blue-500 border-x-gray-100/50 border-b-gray-100/50 relative overflow-hidden">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="text-lg">{statusConfig.icon}</span>
                        <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">Mission Status: <span className={`ml-1 ${statusConfig.textColor}`}>{status}</span></span>
                        {statusConfig.pulse && (
                            <div className={`w-3 h-3 rounded-full ${statusConfig.color} animate-pulse shadow-sm`}></div>
                        )}
                    </div>

                    <div className="hidden md:block w-px h-8 bg-gray-200"></div>

                    <div className="flex items-center gap-2 w-full md:w-auto overflow-hidden">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-sm font-semibold text-gray-600 truncate">{location}</span>
                    </div>

                    <div className="hidden md:block w-px h-8 bg-gray-200"></div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Traffic Ahead:</span>
                        <span className={`text-sm font-bold px-3 py-1 rounded-full flex items-center gap-1 ${getTrafficDensityColor(trafficDensity)}`}>
                            {trafficDensity} {getTrafficDensityEmoji(trafficDensity)}
                        </span>
                    </div>
                </div>

                {/* Progress Bar Layer */}
                {(status === 'En Route' || status === 'Green Corridor Active' || status === 'Arrived') && (
                    <div className="mt-2 w-full flex flex-col gap-2 relative">
                        <div className="flex justify-between items-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                            <span>{startLocName || 'Hospital'}</span>
                            <span className="text-blue-600">Route Progress: {Math.round(progress)}%</span>
                            <span>{endLocName || 'Target'}</span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden flex relative">
                            <div
                                className={`h-full transition-all duration-300 ${status === 'Arrived' ? 'bg-purple-500' : 'bg-gradient-to-r from-green-400 to-green-500 glow-pulse'}`}
                                style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
                            ></div>
                        </div>
                        {/* Moving Ambulance Icon on Progress Bar */}
                        {status !== 'Arrived' && (
                            <div
                                className="absolute top-6 transform -translate-x-1/2 transition-all duration-300 z-10 text-xl"
                                style={{ left: `${Math.min(Math.max(progress, 0), 100)}%` }}
                            >
                                🚑
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Mission Timeline */}
            {(status !== 'Awaiting Dispatch') && (
                <div className="rounded-3xl bg-white shadow-modern p-5 flex flex-col gap-4 border border-gray-100/50">
                    <h3 className="text-sm font-bold text-gray-800 uppercase tracking-widest border-b border-gray-100 pb-2">Mission Timeline</h3>
                    <div className="flex flex-col gap-4 relative pl-2 mt-1">
                        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gray-200 z-0"></div>

                        <div className="flex items-center gap-3 relative z-10">
                            <div className="w-6 h-6 rounded-full bg-blue-500 flex justify-center items-center shadow-md">
                                <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                            </div>
                            <span className="text-sm font-bold text-gray-800">Dispatch Requested</span>
                        </div>

                        <div className="flex items-center gap-3 relative z-10">
                            <div className={`w-6 h-6 rounded-full flex justify-center items-center transition-colors ${status !== 'Awaiting Dispatch' ? 'bg-blue-500 shadow-md' : 'bg-gray-200'}`}>
                                <div className={`w-2.5 h-2.5 rounded-full ${status !== 'Awaiting Dispatch' ? 'bg-white' : 'bg-gray-400'}`}></div>
                            </div>
                            <span className={`text-sm font-bold ${status !== 'Awaiting Dispatch' ? 'text-gray-800' : 'text-gray-400'}`}>Route Generated</span>
                        </div>

                        <div className="flex items-center gap-3 relative z-10">
                            <div className={`w-6 h-6 rounded-full flex justify-center items-center transition-colors ${status === 'Green Corridor Active' || status === 'En Route' || status === 'Arrived' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-gray-200'}`}>
                                <div className={`w-2.5 h-2.5 rounded-full ${status === 'Green Corridor Active' || status === 'En Route' || status === 'Arrived' ? 'bg-white' : 'bg-gray-400'}`}></div>
                            </div>
                            <span className={`text-sm font-bold ${status === 'Green Corridor Active' || status === 'En Route' || status === 'Arrived' ? 'text-gray-800' : 'text-gray-400'}`}>Green Corridor Activated</span>
                        </div>

                        <div className="flex items-center gap-3 relative z-10">
                            <div className={`w-6 h-6 rounded-full flex justify-center items-center transition-colors ${status === 'En Route' || status === 'Arrived' ? 'bg-blue-500 shadow-md' : 'bg-gray-200'}`}>
                                <div className={`w-2.5 h-2.5 rounded-full ${status === 'En Route' || status === 'Arrived' ? 'bg-white' : 'bg-gray-400'}`}></div>
                            </div>
                            <span className={`text-sm font-bold ${status === 'En Route' || status === 'Arrived' ? 'text-gray-800' : 'text-gray-400'}`}>Ambulance En Route</span>
                        </div>

                        <div className="flex items-center gap-3 relative z-10">
                            <div className={`w-6 h-6 rounded-full flex justify-center items-center transition-colors ${status === 'Arrived' ? 'bg-purple-500 shadow-md' : 'bg-gray-200'}`}>
                                <div className={`w-2.5 h-2.5 rounded-full ${status === 'Arrived' ? 'bg-white' : 'bg-gray-400'}`}></div>
                            </div>
                            <span className={`text-sm font-bold ${status === 'Arrived' ? 'text-gray-800' : 'text-gray-400'}`}>Destination Reached</span>
                        </div>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                .glow-pulse {
                    box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
                    animation: progressPulse 2s infinite;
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

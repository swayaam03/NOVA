import React from 'react';

const TripIntelligencePanel = ({
    distance = "0 km",
    eta = "--:--",
    signalsCleared = 0,
    avgSpeed = "0 km/h",
    status = "Awaiting Dispatch",
    location = "Standby Location",
    trafficDensity = "LOW"
}) => {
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
                        <span className="text-3xl font-bold text-signal-green tracking-tight">{signalsCleared}</span>
                        {signalsCleared > 0 && (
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

            {/* Mission Telemetry */}
            <div className="rounded-3xl bg-white shadow-modern p-5 flex flex-col md:flex-row items-center justify-between gap-4 h-auto md:h-20 border border-t-[3px] border-t-blue-500 border-x-gray-100/50 border-b-gray-100/50">
                <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${status === 'En Route' ? 'bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.6)]' : status === 'Arrived' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">Mission Status: <span className={`ml-1 ${status === 'En Route' ? 'text-blue-600' : status === 'Arrived' ? 'text-green-600' : 'text-gray-500'}`}>{status}</span></span>
                </div>

                <div className="hidden md:block w-px h-8 bg-gray-200"></div>

                <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-sm font-semibold text-gray-600">{location}</span>
                </div>

                <div className="hidden md:block w-px h-8 bg-gray-200"></div>

                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Traffic Ahead:</span>
                    <span className={`text-sm font-bold px-3 py-1 rounded-full ${trafficDensity === 'HIGH' ? 'bg-red-100 text-red-700' : trafficDensity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                        {trafficDensity}
                    </span>
                </div >
            </div >
        </div >
    );
};

export default TripIntelligencePanel;

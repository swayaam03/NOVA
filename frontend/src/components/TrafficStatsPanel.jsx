import React from 'react';

const TrafficStatsPanel = ({ totalVehicles, maxCongestion, systemStatus, emergencyEvents = 0, priorityOverrides = 0 }) => {
    const isEmergency = systemStatus === 'EMERGENCY';

    return (
        <div className={`rounded-3xl bg-card shadow-modern p-6 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0 h-auto md:h-24 transition-all duration-500 ${
            isEmergency ? 'ring-2 ring-red-400/40 shadow-[0_0_15px_rgba(255,59,48,0.15)]' : ''
        }`}>
            <div className="flex flex-col items-center md:items-start justify-center">
                <span className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Total Vehicles</span>
                <span className="text-3xl font-bold text-text-primary tracking-tight">{totalVehicles || 0}</span>
            </div>

            <div className="w-full md:w-px h-px md:h-12 bg-gray-200"></div>

            <div className="flex flex-col items-center md:items-start justify-center">
                <span className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Max Congestion</span>
                <div className="flex items-center gap-2">
                    <span className="text-3xl font-bold text-text-primary tracking-tight">{maxCongestion || '-'}</span>
                    <div className="w-2.5 h-2.5 rounded-full bg-signal-red shadow-[0_0_8px_rgba(255,59,48,0.6)] animate-pulse"></div>
                </div>
            </div>

            <div className="w-full md:w-px h-px md:h-12 bg-gray-200"></div>

            <div className="flex flex-col items-center md:items-start justify-center">
                <span className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">System Status</span>
                {isEmergency ? (
                    <span className="text-lg font-bold text-[#FF3B30] flex items-center gap-1.5 bg-[#FF3B30]/10 px-3 py-1 rounded-full uppercase animate-pulse">
                        🚨
                        EMERGENCY
                    </span>
                ) : (
                    <span className="text-lg font-bold text-signal-green flex items-center gap-1.5 bg-signal-green/10 px-3 py-1 rounded-full uppercase">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        {systemStatus || 'OPTIMAL'}
                    </span>
                )}
            </div>

            <div className="w-full md:w-px h-px md:h-12 bg-gray-200"></div>

            <div className="flex flex-col items-center md:items-start justify-center">
                <span className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Emergency Events</span>
                <span className={`text-3xl font-bold tracking-tight ${emergencyEvents > 0 ? 'text-[#FF3B30]' : 'text-text-primary'}`}>{emergencyEvents}</span>
            </div>

            <div className="w-full md:w-px h-px md:h-12 bg-gray-200"></div>

            <div className="flex flex-col items-center md:items-start justify-center">
                <span className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Priority Overrides</span>
                <span className={`text-3xl font-bold tracking-tight ${priorityOverrides > 0 ? 'text-orange-500' : 'text-text-primary'}`}>{priorityOverrides}</span>
            </div>
        </div>
    );
};

export default TrafficStatsPanel;

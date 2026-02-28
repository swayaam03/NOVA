import React from 'react';

const TrafficStatsPanel = () => {
    return (
        <div className="h-24 rounded-3xl bg-card shadow-modern px-8 py-4 flex items-center justify-between">
            <div className="flex flex-col justify-center">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Vehicles</span>
                <span className="text-3xl font-bold text-gray-900 tracking-tight">154</span>
            </div>

            <div className="w-px h-12 bg-gray-200"></div>

            <div className="flex flex-col justify-center">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Max Congestion</span>
                <div className="flex items-center gap-2">
                    <span className="text-3xl font-bold text-gray-900 tracking-tight">Lane 3</span>
                    <div className="w-2.5 h-2.5 rounded-full bg-signal-red shadow-[0_0_8px_rgba(255,59,48,0.6)] animate-pulse"></div>
                </div>
            </div>

            <div className="w-px h-12 bg-gray-200"></div>

            <div className="flex flex-col justify-center">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">System Status</span>
                <span className="text-lg font-bold text-signal-green flex items-center gap-1.5 bg-signal-green/10 px-3 py-1 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    OPTIMAL
                </span>
            </div>
        </div>
    );
};

export default TrafficStatsPanel;

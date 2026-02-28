import React from 'react';

const CameraCard = ({ lane, density, vehicles, hasAmbulance }) => {
    const densColor = density === 'LOW' ? 'text-signal-green bg-signal-green/10'
        : density === 'MEDIUM' ? 'text-signal-yellow bg-signal-yellow/10'
            : 'text-signal-red bg-signal-red/10';

    return (
        <div className="rounded-3xl bg-card shadow-modern p-5 flex flex-col relative group transition-shadow hover:shadow-modern-hover">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-signal-green shadow-[0_0_8px_rgba(52,199,89,0.5)]"></div>
                    <span className="font-bold text-gray-900 tracking-tight text-lg">Lane {lane}</span>
                </div>

                {/* Badges */}
                <div className="flex gap-2">
                    {hasAmbulance && (
                        <span className="px-3 py-1 bg-signal-red/10 text-signal-red text-xs font-bold rounded-full flex items-center gap-1.5">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 animate-pulse" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            EMERGENCY
                        </span>
                    )}
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${densColor}`}>
                        {density}
                    </span>
                </div>
            </div>

            {/* Video Placeholder */}
            <div className="flex-1 rounded-2xl bg-btn-flat flex flex-col items-center justify-center relative overflow-hidden min-h-[160px]">

                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span className="text-sm font-medium text-gray-400">Camera Feed Offline</span>

                {/* Overlay Stats */}
                <div className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/80 backdrop-blur-md rounded-xl text-gray-900 text-sm font-bold shadow-sm">
                    {vehicles} <span className="text-gray-500 font-medium text-xs">Vehicles</span>
                </div>
            </div>
        </div>
    );
};

export default CameraCard;

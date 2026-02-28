import React from 'react';

const CameraCard = ({ lane, density, vehicles, hasAmbulance, signalState, userRole, onOverride }) => {
    const densColor = density === 'LOW' ? 'text-[#34C759] bg-[#34C759]/10'
        : density === 'MEDIUM' ? 'text-[#FFCC00] bg-[#FFCC00]/10'
            : 'text-[#FF3B30] bg-[#FF3B30]/10';

    return (
        <div className="rounded-3xl bg-card shadow-modern p-6 lg:p-7 flex flex-col relative group transition-shadow hover:shadow-modern-hover border border-white">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <span className="font-black text-gray-800 tracking-tight text-xl">Lane {lane}</span>

                    {/* Authorized Manual Override Button */}
                    {(userRole === 'admin' || userRole === 'police') && (
                        <button
                            onClick={onOverride}
                            className="ml-2 px-3 py-1 bg-white border border-gray-200 text-[#34C759] hover:bg-[#34C759] hover:text-white hover:border-[#34C759] text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm transition-colors duration-200 flex items-center gap-1.5 focus:outline-none"
                            title="Force Green Signal (10s Override)"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                            </svg>
                            Force Green
                        </button>
                    )}
                </div>

                {/* Badges */}
                <div className="flex gap-2.5">
                    {hasAmbulance && (
                        <span className="px-3.5 py-1.5 bg-[#FF3B30]/10 text-[#FF3B30] text-xs font-black rounded-xl flex items-center gap-1.5 tracking-wider uppercase">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 animate-pulse" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            Emergency
                        </span>
                    )}
                    <span className={`px-3.5 py-1.5 text-xs font-black rounded-xl tracking-wider uppercase ${densColor}`}>
                        {density}
                    </span>
                </div>
            </div>

            {/* 2-Column Layout for Signal and Camera */}
            <div className="flex-1 flex gap-5">

                {/* Traffic Signal Vertical Component */}
                <div className="w-16 shrink-0 bg-[#E2E2E2] rounded-full py-4 px-2 flex flex-col justify-between items-center shadow-inner border border-gray-100/50">
                    <div className={`w-10 h-10 rounded-full transition-all duration-300 ${signalState === 'red' ? 'bg-[#FF3B30] shadow-[0_0_12px_rgba(255,59,48,0.6)]' : 'bg-gray-100/50 opacity-40 mix-blend-multiply'}`}></div>
                    <div className={`w-10 h-10 rounded-full transition-all duration-300 ${signalState === 'yellow' ? 'bg-[#FFCC00] shadow-[0_0_12px_rgba(255,204,0,0.6)]' : 'bg-gray-100/50 opacity-40 mix-blend-multiply'}`}></div>
                    <div className={`w-10 h-10 rounded-full transition-all duration-300 ${signalState === 'green' ? 'bg-[#34C759] shadow-[0_0_12px_rgba(52,199,89,0.6)]' : 'bg-gray-100/50 opacity-40 mix-blend-multiply'}`}></div>
                </div>

                {/* Video Placeholder */}
                <div className="flex-1 rounded-2xl bg-[#F8F9FA] shadow-[inset_0_2px_6px_rgba(0,0,0,0.05)] border border-gray-200/60 flex flex-col items-center justify-center relative overflow-hidden min-h-[160px]">

                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400 mb-2 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm font-bold text-gray-400">Feed Offline</span>

                    {/* Overlay Stats */}
                    <div className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/90 backdrop-blur-md rounded-xl text-gray-900 text-sm font-black shadow-sm flex items-center gap-1.5 border border-white/50">
                        {vehicles} <span className="text-gray-500 font-bold text-xs uppercase tracking-wider">Veh</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default CameraCard;

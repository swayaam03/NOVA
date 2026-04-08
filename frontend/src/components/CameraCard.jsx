import React, { useState, useRef } from 'react';

const CameraCard = ({ lane, density, vehicles, hasAmbulance, signalState, userRole, simulationStatus, simulationStarted, isManualEmergency, onOverride, onUploadVideo, onManualEmergency }) => {
    const [videoSrc, setVideoSrc] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setVideoSrc(URL.createObjectURL(file));
            onUploadVideo(lane, file);
        }
    };

    const triggerUpload = () => fileInputRef.current?.click();
    const densColor = density === 'LOW' ? 'text-[#34C759] bg-[#34C759]/10'
        : density === 'MEDIUM' ? 'text-[#FFCC00] bg-[#FFCC00]/10'
            : 'text-[#FF3B30] bg-[#FF3B30]/10';

    const isEmergencyActive = hasAmbulance || isManualEmergency;

    return (
        <div className={`rounded-3xl bg-bg-secondary shadow-modern p-6 lg:p-7 flex flex-col relative group transition-all duration-500 hover:shadow-modern-hover border ${
            simulationStarted && isEmergencyActive 
                ? 'border-red-400 shadow-[0_0_20px_rgba(255,59,48,0.3)] ring-2 ring-red-400/50' 
                : simulationStarted && signalState === 'green' 
                    ? 'border-[#34C759]/40 shadow-[0_0_15px_rgba(52,199,89,0.2)]' 
                    : 'border-border-base'
        }`}>
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <span className="font-black text-text-primary tracking-tight text-xl">Lane {lane}</span>

                    {/* Authorized Manual Override Button */}
                    {(userRole === 'admin' || userRole === 'police') && (
                        <button
                            onClick={onOverride}
                            disabled={!simulationStarted}
                            className={`ml-2 px-3 py-1 bg-bg-secondary border border-border-base text-[#34C759] text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm transition-colors duration-200 flex items-center gap-1.5 focus:outline-none ${simulationStarted ? 'hover:bg-[#34C759] hover:text-white hover:border-[#34C759]' : 'opacity-50 cursor-not-allowed'}`}
                            title="Force Green Signal (10s Override)"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                            </svg>
                            Force Green
                        </button>
                    )}

                    {/* Manual Emergency Toggle */}
                    {(userRole === 'admin' || userRole === 'police') && (
                        <button
                            onClick={onManualEmergency}
                            className={`ml-1 px-3 py-1 border text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm transition-all duration-200 flex items-center gap-1.5 focus:outline-none ${
                                isManualEmergency
                                    ? 'bg-red-500 border-red-500 text-white shadow-red-500/30'
                                    : 'bg-bg-secondary border-border-base text-red-500 hover:bg-red-500 hover:text-white hover:border-red-500'
                            }`}
                            title="Toggle Emergency Mode for this lane"
                        >
                            🚑 Emergency
                        </button>
                    )}
                </div>

                {/* Badges */}
                <div className="flex gap-2.5">
                    {isEmergencyActive && simulationStarted && (
                        <span className="px-3.5 py-1.5 bg-[#FF3B30]/10 text-[#FF3B30] text-xs font-black rounded-xl flex items-center gap-1.5 tracking-wider uppercase animate-pulse">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            🚑 Emergency Detected
                        </span>
                    )}
                    <span className={`px-3.5 py-1.5 text-xs font-black rounded-xl tracking-wider uppercase transition-colors duration-500 ${simulationStarted ? densColor : 'bg-bg-elevated/50 text-text-muted'}`}>
                        {simulationStarted ? density : 'IDLE'}
                    </span>
                </div>
            </div>

            {/* 2-Column Layout for Signal and Camera */}
            <div className="flex-1 flex gap-5">

                {/* Traffic Signal Vertical Component */}
                <div className={`w-16 shrink-0 rounded-full py-4 px-2 flex flex-col justify-between items-center shadow-inner border transition-all duration-500 ${
                    !simulationStarted ? 'bg-bg-elevated border-border-base grayscale opacity-50' : 
                    isEmergencyActive ? 'bg-red-500/10 border-red-500/30' : 'bg-bg-elevated border-border-base'
                }`}>
                    <div className={`w-10 h-10 rounded-full transition-all duration-500 ${simulationStarted && signalState === 'red' ? 'bg-[#FF3B30] shadow-[0_0_12px_rgba(255,59,48,0.6)]' : 'bg-slate-700/50'}`}></div>
                    <div className={`w-10 h-10 rounded-full transition-all duration-500 ${simulationStarted && signalState === 'yellow' ? 'bg-[#FFCC00] shadow-[0_0_12px_rgba(255,204,0,0.6)]' : 'bg-slate-700/50'}`}></div>
                    <div className={`w-10 h-10 rounded-full transition-all duration-500 ${simulationStarted && signalState === 'green' ? 'bg-[#34C759] shadow-[0_0_16px_rgba(52,199,89,0.7)]' : 'bg-slate-700/50'}`}></div>
                </div>

                {/* Video Placeholder or Active Feed */}
                <div className="flex-1 rounded-2xl bg-bg-elevated/50 shadow-[inset_0_2px_6px_rgba(0,0,0,0.05)] border border-border-base flex flex-col items-center justify-center relative overflow-hidden min-h-[160px]">
                    {videoSrc ? (
                        <>
                            <video src={videoSrc} autoPlay loop muted className="w-full h-full object-cover absolute inset-0 z-0 opacity-90" />
                            {simulationStatus === 'processing' && (
                                <div className="absolute inset-0 z-10 bg-black/40 flex flex-col items-center justify-center backdrop-blur-sm transition-all duration-300">
                                    <svg className="animate-spin h-8 w-8 text-white mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span className="text-white font-bold text-sm tracking-widest leading-tight">Analyzing<br/>Vehicles...</span>
                                </div>
                            )}
                            {simulationStatus === 'completed' && videoSrc && (
                                <div className={`absolute top-2 left-2 z-10 px-2.5 py-1 text-white text-[10px] font-black tracking-widest uppercase rounded-lg shadow-sm flex items-center gap-1.5 border transition-all duration-500 ${
                                    isEmergencyActive
                                        ? 'bg-red-500 border-red-500/50'
                                        : 'bg-[#34C759] border-[#34C759]/50'
                                }`}>
                                    <span className="w-1.5 h-1.5 rounded-full bg-bg-secondary animate-pulse"></span>
                                    {isEmergencyActive ? '🚑 EMERGENCY' : 'LIVE'}
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-text-muted mb-2 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            <span className="text-sm font-bold text-text-muted mb-4">Feed Offline</span>
                            <button onClick={triggerUpload} className="px-5 py-2.5 bg-bg-secondary hover:bg-bg-elevated text-text-primary text-[11px] font-black uppercase tracking-widest rounded-xl shadow-sm border border-border-base/60 transition-all duration-300 flex items-center gap-2">
                                <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                                Upload Video
                            </button>
                            <input type="file" accept="video/*" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
                        </>
                    )}

                    {/* Overlay Stats */}
                    {simulationStarted && (
                        <div className="absolute bottom-3 right-3 px-3 py-1.5 bg-bg-secondary/90 backdrop-blur-md rounded-xl text-text-primary text-sm font-black shadow-sm flex items-center gap-1.5 border border-border-base z-20 transition-all duration-500">
                            {vehicles} <span className="text-text-secondary font-bold text-xs uppercase tracking-wider">Veh</span>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default CameraCard;

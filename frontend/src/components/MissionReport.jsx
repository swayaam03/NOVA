import React from 'react';

const MissionReport = ({ mission, onClose }) => {
    if (!mission) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex justify-center items-center p-4">
            <div className="bg-bg-secondary rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in-up border border-border-base">
                {/* Header Header */}
                <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 text-center text-white relative">
                    <button 
                        onClick={onClose}
                        className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                    <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg shadow-green-500/30">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                    </div>
                    <h2 className="text-2xl font-black tracking-tight mb-1">Mission Completed</h2>
                    <p className="text-gray-300 font-medium text-sm">Target reached successfully</p>
                </div>

                <div className="p-6">
                    <div className="bg-bg-elevated rounded-2xl p-4 border border-border-base flex items-center justify-between mb-6">
                        <div className="flex flex-col items-center flex-1">
                            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-1">Time Saved</span>
                            <span className="text-2xl font-black text-green-500">{mission.timeSaved}<span className="text-sm font-bold text-text-muted ml-1">mins</span></span>
                        </div>
                        <div className="w-px h-10 bg-gray-200"></div>
                        <div className="flex flex-col items-center flex-1">
                            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-1">Time Taken</span>
                            <span className="text-2xl font-black text-text-primary">{mission.timeTaken}<span className="text-sm font-bold text-text-muted ml-1">mins</span></span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-2 border-b border-border-base">
                            <span className="text-text-secondary font-medium text-sm">Route</span>
                            <span className="font-bold text-text-primary text-sm text-right">
                                {mission.source} <br/> <span className="text-text-muted">↓</span> <br/> {mission.destination}
                            </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-border-base">
                            <span className="text-text-secondary font-medium text-sm">Distance</span>
                            <span className="font-bold text-text-primary text-sm">{mission.distance} km</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-border-base">
                            <span className="text-text-secondary font-medium text-sm">Signals Auto-Cleared</span>
                            <span className="font-bold text-text-primary text-sm">{mission.signalsCleared}</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                            <span className="text-text-secondary font-medium text-sm">Ambulance ID</span>
                            <span className="font-bold text-red-500 text-sm">{mission.ambulanceId || 'AMB-001'}</span>
                        </div>
                    </div>

                    <div className="mt-8">
                        <button 
                            onClick={onClose}
                            className="w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 rounded-xl transition-all shadow-md active:scale-[0.98]"
                        >
                            Acknowledge & Close
                        </button>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{__html: `
                @keyframes fadeInUp {
                    from { transform: translateY(20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                .animate-fade-in-up { animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
            `}} />
        </div>
    );
};

export default MissionReport;

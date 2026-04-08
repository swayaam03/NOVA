import React, { useEffect, useState } from 'react';
import socket from '../services/socket';
import { Ambulance, CheckCircle, X } from '@phosphor-icons/react';

const MissionToast = () => {
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        const handleMissionStarted = (mission) => {
            const id = Date.now();
            setToasts(prev => [...prev, { id, ...mission }]);

            // Auto dismiss after 6 seconds
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, 6000);
        };

        const handleMissionCompleted = (mission) => {
            const id = Date.now() + 1; // Ensure unique ID
            setToasts(prev => [...prev, { id, isCompletion: true, ...mission }]);

            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, 5000);
        };

        socket.on('mission:started', handleMissionStarted);
        socket.on('mission:completed', handleMissionCompleted);

        return () => {
            socket.off('mission:started', handleMissionStarted);
            socket.off('mission:completed', handleMissionCompleted);
        };
    }, []);

    const dismissToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-20 right-6 z-[99999] flex flex-col gap-3 pointer-events-none">
            {toasts.map(toast => (
                <div 
                    key={toast.id} 
                    className={`w-80 sm:w-96 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] p-4 flex gap-4 pointer-events-auto transition-all animate-toast-slide-in border ${
                        toast.isCompletion 
                        ? 'bg-bg-secondary border-border-base ring-1 ring-emerald-500/10' 
                        : 'bg-bg-secondary border-border-base ring-1 ring-accent-red/10'
                    }`}
                >
                    <div className="flex-shrink-0 pt-0.5">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            toast.isCompletion 
                            ? 'bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/20' 
                            : 'bg-accent-red/10 text-accent-red ring-1 ring-accent-red/20 motion-safe:animate-pulse'
                        }`}>
                            {toast.isCompletion ? (
                                <CheckCircle className="w-5 h-5" weight="fill" />
                            ) : (
                                <Ambulance className="w-5 h-5" weight="fill" />
                            )}
                        </div>
                    </div>
                    
                    <div className="flex-1 flex flex-col min-w-0">
                        <div className="flex items-start justify-between gap-3">
                            <h4 className={`font-semibold text-[11px] uppercase tracking-wider mt-0.5 ${
                                toast.isCompletion ? 'text-emerald-500' : 'text-accent-red'
                            }`}>
                                {toast.isCompletion ? 'Mission Completed' : 'Mission Started'}
                            </h4>
                            <button 
                                onClick={() => dismissToast(toast.id)}
                                className="flex-shrink-0 text-text-muted hover:text-text-secondary hover:bg-bg-elevated h-8 w-8 flex items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 mt-[-4px] mr-[-8px]"
                                aria-label="Dismiss notification"
                            >
                                <X className="w-4 h-4" weight="bold" />
                            </button>
                        </div>
                        <p className="text-text-primary font-bold text-sm truncate">
                            {toast.ambulanceId}
                        </p>
                        <p className="text-text-secondary font-medium text-xs mt-0.5 leading-relaxed">
                            {toast.isCompletion 
                            ? `Arrived safely. Time saved: ${toast.timeSaved} mins.`
                            : `Route: ${toast.source} → ${toast.destination}`
                            }
                        </p>
                    </div>
                </div>
            ))}

            <style dangerouslySetInnerHTML={{__html: `
                @keyframes toastSlideIn {
                    from { transform: translateX(20px) scale(0.95); opacity: 0; }
                    to { transform: translateX(0) scale(1); opacity: 1; }
                }
                .animate-toast-slide-in { animation: toastSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
            `}} />
        </div>
    );
};

export default MissionToast;

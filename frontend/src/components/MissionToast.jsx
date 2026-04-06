import React, { useEffect, useState } from 'react';
import socket from '../services/socket';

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
        <div className="fixed top-20 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
            {toasts.map(toast => (
                <div 
                    key={toast.id} 
                    className={`w-80 sm:w-96 rounded-xl shadow-2xl p-4 flex gap-4 pointer-events-auto transition-all animate-fade-in-up border ${
                        toast.isCompletion 
                        ? 'bg-white border-green-200' 
                        : 'bg-white border-red-200'
                    }`}
                >
                    <div className="flex-shrink-0 pt-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            toast.isCompletion ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600 animate-pulse'
                        }`}>
                            <span className="text-xl">🚑</span>
                        </div>
                    </div>
                    
                    <div className="flex-1 flex flex-col pt-1">
                        <h4 className={`font-bold text-sm uppercase tracking-wide ${
                            toast.isCompletion ? 'text-green-700' : 'text-red-600'
                        }`}>
                            {toast.isCompletion ? 'Mission Completed' : 'Mission Started'}
                        </h4>
                        <p className="text-gray-800 font-bold text-sm mt-1">{toast.ambulanceId}</p>
                        <p className="text-gray-500 font-medium text-xs mt-0.5 leading-relaxed">
                            {toast.isCompletion 
                            ? `Arrived safely. Time saved: ${toast.timeSaved} mins.`
                            : `Route: ${toast.source} → ${toast.destination}`
                            }
                        </p>
                    </div>

                    <button 
                        onClick={() => dismissToast(toast.id)}
                        className="flex-shrink-0 text-gray-400 hover:text-gray-600 h-6 w-6 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                </div>
            ))}

            <style dangerouslySetInnerHTML={{__html: `
                @keyframes fadeInUp {
                    from { transform: translateY(-20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                .animate-fade-in-up { animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
            `}} />
        </div>
    );
};

export default MissionToast;

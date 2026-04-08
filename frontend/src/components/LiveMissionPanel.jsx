import React, { useEffect, useState } from 'react';
import socket from '../services/socket';
import { apiUrl } from '../services/api';

const LiveMissionPanel = () => {
    const [missions, setMissions] = useState([]);

    useEffect(() => {
        // Fetch current active missions on mount
        const fetchMissions = async () => {
            try {
                const token = sessionStorage.getItem('token');
                if (!token) return;
                
                const res = await fetch(apiUrl('/api/missions'), {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    // Take only recent missions or active ones
                    const activeOrRecent = data.filter(m => m.status === 'In Progress' || new Date(m.date) > new Date(Date.now() - 24 * 60 * 60 * 1000)).slice(0, 5);
                    setMissions(activeOrRecent);
                }
            } catch (err) {
                console.error("Failed to fetch missions for live panel", err);
            }
        };

        fetchMissions();

        // Listen for socket events
        socket.on('mission:started', (newMission) => {
            setMissions(prev => [newMission, ...prev].slice(0, 5)); // Keep only latest 5 for the panel
        });

        socket.on('mission:completed', (completedMission) => {
            setMissions(prev => prev.map(m => m.missionId === completedMission.missionId ? completedMission : m));
        });

        return () => {
            socket.off('mission:started');
            socket.off('mission:completed');
        };
    }, []);

    if (missions.length === 0) {
        return (
            <div className="bg-bg-secondary p-6 rounded-2xl border border-border-base shadow-sm mt-6">
                <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center gap-2">
                    <span className="text-xl">📡</span> Live Mission Feed
                </h3>
                <div className="py-8 text-center bg-bg-elevated rounded-xl border border-dashed border-gray-300">
                    <p className="text-text-secondary font-medium">No active or recent missions</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-bg-secondary p-6 rounded-2xl border border-border-base shadow-sm mt-6">
            <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-xl">📡</span> Live Mission Feed
                </div>
                {missions.some(m => m.status === 'In Progress') && (
                    <span className="flex h-3 w-3 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                )}
            </h3>

            <div className="flex flex-col gap-3">
                {missions.map(mission => (
                    <div key={mission.missionId} className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                        mission.status === 'In Progress' ? 'bg-accent-red/10 border-accent-red/20 shadow-sm' : 'bg-bg-elevated border-border-base'
                    }`}>
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded w-fit ${
                                    mission.status === 'In Progress' ? 'bg-red-500 text-white' : 'bg-bg-secondary text-text-secondary border border-border-base'
                                }`}>
                                    {mission.status === 'In Progress' ? 'ACTIVE' : 'COMPLETED'}
                                </span>
                                <span className="text-sm font-bold text-text-primary">{mission.ambulanceId}</span>
                            </div>
                            <span className="text-sm font-medium text-text-secondary mt-1">
                                {mission.source} <span className="mx-1 text-text-muted font-bold">→</span> {mission.destination}
                            </span>
                        </div>
                        
                        <div className="flex flex-col items-end gap-1">
                            {mission.status === 'In Progress' ? (
                                <>
                                    <span className="text-xs font-bold text-red-500">ETA: {mission.optimizedETA}m</span>
                                    <span className="text-xs font-medium text-text-secondary">Started: {new Date(mission.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                </>
                            ) : (
                                <>
                                    <span className="text-xs font-bold text-green-600">Saved: {mission.timeSaved}m</span>
                                    <span className="text-xs font-medium text-text-secondary">{mission.timeTaken} mins total</span>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LiveMissionPanel;

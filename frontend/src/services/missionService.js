import { apiUrl, authHeaders } from './api';

const MISSIONS_URL = apiUrl('/api/missions');

/**
 * Start a new mission when route is generated.
 * Returns the created mission object (includes missionId).
 */
export const startMission = async (token, { source, destination, distance, normalETA, optimizedETA, ambulanceId }) => {
    const res = await fetch(`${MISSIONS_URL}/start`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ source, destination, distance, normalETA, optimizedETA, ambulanceId })
    });
    if (!res.ok) throw new Error('Failed to start mission');
    return res.json();
};

/**
 * Mark an active mission as completed when ambulance arrives.
 */
export const completeMission = async (token, { missionId, signalsCleared, timeSaved, timeTaken }) => {
    const res = await fetch(`${MISSIONS_URL}/complete`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ missionId, signalsCleared, timeSaved, timeTaken })
    });
    if (!res.ok) throw new Error('Failed to complete mission');
    return res.json();
};

/**
 * Fetch all missions sorted by date.
 */
export const getMissions = async (token) => {
    const res = await fetch(MISSIONS_URL, {
        headers: authHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to fetch missions');
    return res.json();
};

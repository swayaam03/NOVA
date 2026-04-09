/**
 * Frontend Analytics Service — Simulation-Driven
 * Consumes backend aggregation APIs backed by SimulationRun data.
 */
import { apiUrl } from './api';

const API_URL = apiUrl('/api/analytics');

export const fetchAnalyticsOverview = async (token) => {
    const response = await fetch(`${API_URL}/overview`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!response.ok) throw new Error('Failed to fetch analytics overview');
    return response.json();
};

export const fetchLaneDistribution = async (token) => {
    const response = await fetch(`${API_URL}/lane-distribution`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!response.ok) throw new Error('Failed to fetch lane distribution');
    return response.json();
};

export const fetchEmergencyDistribution = async (token) => {
    const response = await fetch(`${API_URL}/emergency-distribution`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!response.ok) throw new Error('Failed to fetch emergency distribution');
    return response.json();
};

export const fetchTrafficTrend = async (token) => {
    const response = await fetch(`${API_URL}/traffic-trend`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!response.ok) throw new Error('Failed to fetch traffic trend data');
    return response.json();
};

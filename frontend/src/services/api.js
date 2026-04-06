// ─── Centralized API Configuration ──────────────────────────────
// All API calls should use this module for base URL resolution.
// Works on localhost AND over LAN (mobile devices, other machines).

const API_PORT = 5000;

/**
 * Dynamically resolve the API base URL.
 * - In development: uses the current browser hostname (works on LAN)
 * - In production: can be overridden via environment variable
 */
const getBaseUrl = () => {
    // If a production URL is set via Vite env, use it
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL;
    }

    // Dynamic: use the hostname the browser is currently connected to
    // This makes the app work on localhost AND over LAN (e.g., 192.168.x.x)
    const hostname = window.location.hostname;
    return `http://${hostname}:${API_PORT}`;
};

export const API_BASE_URL = getBaseUrl();
export const SOCKET_URL = getBaseUrl();

/**
 * Helper to build full API endpoint URLs.
 * @param {string} path - API path (e.g., '/api/missions')
 * @returns {string} Full URL
 */
export const apiUrl = (path) => `${API_BASE_URL}${path}`;

/**
 * Standard auth headers for authenticated API calls.
 * @param {string} token - JWT token
 * @returns {Object} Headers object
 */
export const authHeaders = (token) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
});

/**
 * Standard fetch wrapper with timeout and error handling.
 * @param {string} url - Full URL to fetch
 * @param {Object} options - Fetch options
 * @param {number} timeoutMs - Timeout in milliseconds (default: 15000)
 * @returns {Promise<Response>}
 */
export const apiFetch = async (url, options = {}, timeoutMs = 15000) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(timeoutId);
        return response;
    } catch (error) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new Error('Request timed out. Please check your connection and try again.');
        }
        throw error;
    }
};

export default { API_BASE_URL, SOCKET_URL, apiUrl, authHeaders, apiFetch };

const CARTO_API_KEY = import.meta.env.VITE_CARTO_API_KEY?.trim();

const CARTO_TILE_BASE = {
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    light: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
};

const OSM_FALLBACK = {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

/**
 * Returns Leaflet TileLayer props (`url`, `attribution`) for the active theme.
 * Uses CARTO basemaps when `VITE_CARTO_API_KEY` is configured, falling back to OSM otherwise.
 */
export const getBasemapConfig = (theme) => {
    if (!CARTO_API_KEY) {
        return OSM_FALLBACK;
    }

    const baseUrl = theme === 'dark' ? CARTO_TILE_BASE.dark : CARTO_TILE_BASE.light;
    return {
        url: `${baseUrl}?key=${encodeURIComponent(CARTO_API_KEY)}`,
        attribution:
            '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    };
};

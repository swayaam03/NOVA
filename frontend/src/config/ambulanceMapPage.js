const wrap = (inner, size, bg, border, shadow) =>
    `<div style="background-color:${bg};width:${size}px;height:${size}px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:${border};box-shadow:${shadow};">${inner}</div>`;

const hospitalInner = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 256 256" fill="#fff"><path d="M248,208h-8V128a16,16,0,0,0-16-16H168V48a16,16,0,0,0-16-16H56A16,16,0,0,0,40,48V208H32a8,8,0,0,0,0,16H248a8,8,0,0,0,0-16Zm-120,0H80V160h48Zm0-104H112v16a8,8,0,0,1-16,0V104H80a8,8,0,0,1,0-16H96V72a8,8,0,0,1,16,0V88h16a8,8,0,0,1,0,16Zm96,104H168V128h56Z"/></svg>`;

const pinInner = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 256 256" fill="#fff"><path d="M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z"/></svg>`;

const ambulanceInner = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 256 256" fill="#16a34a"><path d="M255.43,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.92,7.92,0,0,0,255.43,117ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208Zm56-80H120v16a8,8,0,0,1-16,0V128H88a8,8,0,0,1,0-16h16V96a8,8,0,0,1,16,0v16h16a8,8,0,0,1,0,16Zm56,80a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm0-96V88h34.58l9.6,24Z"/></svg>`;

export const leafletMarkerHtml = {
    hospital: wrap(hospitalInner, 36, '#2563eb', '3px solid white', '0 4px 10px rgba(0,0,0,0.15)'),
    destination: wrap(pinInner, 36, '#ef4444', '3px solid white', '0 4px 10px rgba(0,0,0,0.15)'),
    ambulance: `<div style="background-color:#fff;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid #22c55e;box-shadow:0 8px 20px rgba(34,197,94,0.3);">${ambulanceInner}</div>`,
};

export const formatEta = (mins) => {
    if (mins >= 60) {
        const hrs = Math.floor(mins / 60);
        const rem = mins % 60;
        return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
    }
    return `${mins} min`;
};

/**
 * Computes realistic Mumbai road traffic ETAs and Green Corridor savings from OSRM distance/duration.
 * OSRM returns free-flow durations without urban congestion (~12 min for Andheri–Bandra);
 * scaling to ~15 km/h normal traffic and ~36 km/h cleared-corridor speed yields ~40 min normal / ~17 min corridor.
 */
export const computeRealisticRouteMetrics = (rawDistanceMs, rawDurationSecs) => {
    const distanceKm = Math.max(0.5, rawDistanceMs / 1000);
    const freeFlowMins = Math.max(1, Math.ceil(rawDurationSecs / 60));

    const normalETA = Math.max(
        Math.ceil(freeFlowMins * 3.2),
        Math.ceil((distanceKm / 15) * 60)
    );
    const optimizedETA = Math.max(
        1,
        Math.min(
            normalETA - 1,
            Math.max(Math.ceil(freeFlowMins * 1.35), Math.ceil((distanceKm / 36) * 60))
        )
    );
    const timeSaved = Math.max(1, normalETA - optimizedETA);

    return {
        distanceKm: parseFloat(distanceKm.toFixed(1)),
        distanceStr: `${distanceKm.toFixed(1)} km`,
        normalETA,
        optimizedETA,
        timeSaved,
        normalEtaStr: formatEta(normalETA),
        optimizedEtaStr: formatEta(optimizedETA),
        normalAvgSpeed: `${Math.max(10, Math.round(distanceKm / (normalETA / 60)))} km/h`,
        corridorAvgSpeed: `${Math.max(20, Math.round(distanceKm / (optimizedETA / 60)))} km/h`,
        totalSignals: Math.floor(rawDistanceMs / 800) + 3,
    };
};

export const estimateHaversineMeters = ([lat1, lon1], [lat2, lon2]) => {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const straightMeters = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return straightMeters * 1.35; // urban road winding factor
};

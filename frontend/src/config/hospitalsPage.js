import {
    Buildings,
    Ambulance,
    Siren,
    Clock,
    Hospital,
    MagnifyingGlass,
    Circle,
    MapPin,
    X,
    Crosshair,
    CaretRight,
    CircleNotch,
} from '@phosphor-icons/react';

export const statCardsSpec = [
    {
        id: 'facilities',
        label: 'Hospitals',
        sublabel: 'Registered facilities',
        Icon: Buildings,
        iconWrap: 'bg-slate-500/[0.12] text-slate-700 ring-1 ring-slate-500/20',
        format: 'number',
        statKey: 'hospitalCount',
    },
    {
        id: 'fleet',
        label: 'Fleet available',
        sublabel: 'Ready ambulances',
        Icon: Ambulance,
        iconWrap: 'bg-emerald-500/[0.12] text-emerald-700 ring-1 ring-emerald-500/20',
        format: 'fraction',
        statKeyNum: 'fleetAvailable',
        statKeyDen: 'fleetTotal',
    },
    {
        id: 'emergencies',
        label: 'Active emergencies',
        sublabel: 'Across network',
        Icon: Siren,
        iconWrap: 'bg-rose-500/[0.12] text-rose-700 ring-1 ring-rose-500/20',
        format: 'number',
        statKey: 'emergencies',
    },
    {
        id: 'response',
        label: 'Avg response',
        sublabel: 'Network mean',
        Icon: Clock,
        iconWrap: 'bg-sky-500/[0.12] text-sky-700 ring-1 ring-sky-500/20',
        format: 'number',
        statKey: 'avgResponse',
        suffix: ' min',
    },
];

export const loadFilterSpec = [
    { key: 'all', label: 'All', tone: 'slate', useDot: false },
    { key: 'low', label: 'Low', tone: 'emerald', useDot: true },
    { key: 'medium', label: 'Medium', tone: 'amber', useDot: true },
    { key: 'high', label: 'High', tone: 'rose', useDot: true },
];

export const loadBadgeSpec = {
    low: {
        label: 'Low load',
        bg: 'bg-emerald-100',
        text: 'text-emerald-800',
        dot: 'bg-emerald-500',
        pulse: true,
    },
    medium: {
        label: 'Medium load',
        bg: 'bg-amber-100',
        text: 'text-amber-800',
        dot: 'bg-amber-500',
        pulse: true,
    },
    high: {
        label: 'High load',
        bg: 'bg-rose-100',
        text: 'text-rose-800',
        dot: 'bg-rose-500',
        pulse: true,
    },
};

export const availabilityBarSpec = {
    thresholds: [
        { minPct: 60, bar: 'bg-emerald-500' },
        { minPct: 30, bar: 'bg-amber-500' },
        { minPct: 0, bar: 'bg-rose-500' },
    ],
    track: 'bg-slate-100',
};

export const modalStatSpec = [
    { label: 'Total ambulances', valueKey: 'totalAmbulances', wrap: 'bg-slate-50 border-slate-100', labelClass: 'text-slate-600', valueClass: 'text-slate-900' },
    { label: 'Available', valueKey: 'availableAmbulances', wrap: 'bg-emerald-50 border-emerald-100', labelClass: 'text-emerald-700', valueClass: 'text-emerald-800' },
    { label: 'Active emergencies', valueKey: 'activeEmergencies', wrap: 'bg-rose-50 border-rose-100', labelClass: 'text-rose-700', valueClass: 'text-rose-800' },
    { label: 'Avg response', valueKey: 'avgResponse', wrap: 'bg-sky-50 border-sky-100', labelClass: 'text-sky-700', valueClass: 'text-sky-800', suffix: ' min' },
];

export const pageIcons = {
    search: MagnifyingGlass,
    hospital: Hospital,
    empty: Hospital,
    location: MapPin,
    close: X,
    coords: Crosshair,
    detail: CaretRight,
    loading: CircleNotch,
    emergency: Siren,
    clock: Clock,
    ambulance: Ambulance,
    dot: Circle,
};

export const loadDotToneClass = {
    emerald: 'text-emerald-500',
    amber: 'text-amber-500',
    rose: 'text-rose-500',
    slate: 'text-slate-400',
};

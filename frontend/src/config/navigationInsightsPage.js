import {
    Ambulance,
    TrafficSignal,
    Clock,
    Path,
    Hospital,
    Lightning,
    ChartBar,
    MapTrifold,
    Sparkle,
    WarningOctagon,
    Warning,
    Info,
    ArrowRight,
    TrendUp,
    ChartLine,
    CircleNotch,
} from '@phosphor-icons/react';

export const impactStatSpec = [
    {
        id: 'missions',
        label: 'Missions analyzed',
        sublabel: 'From mission history',
        Icon: Ambulance,
        iconWrap: 'bg-slate-500/[0.12] text-slate-700 ring-1 ring-slate-500/20',
        valueKey: 'totalMissions',
        format: 'number',
    },
    {
        id: 'signals',
        label: 'Signals optimized',
        sublabel: 'Coordination events',
        Icon: TrafficSignal,
        iconWrap: 'bg-sky-500/[0.12] text-sky-700 ring-1 ring-sky-500/20',
        valueKey: 'signalsOptimized',
        format: 'number',
    },
    {
        id: 'timeSaved',
        label: 'Time saved',
        sublabel: 'Cumulative estimate',
        Icon: Clock,
        iconWrap: 'bg-emerald-500/[0.12] text-emerald-700 ring-1 ring-emerald-500/20',
        valueKey: 'timeSavedStr',
        format: 'text',
    },
    {
        id: 'corridors',
        label: 'Corridors generated',
        sublabel: 'Approx. from missions',
        Icon: Path,
        iconWrap: 'bg-violet-500/[0.12] text-violet-700 ring-1 ring-violet-500/20',
        valueKey: 'corridorsGenerated',
        format: 'number',
    },
];

export const sectionSpec = {
    hospitals: {
        title: 'Most used hospitals',
        Icon: Hospital,
    },
    speed: {
        title: 'Average speed by zone',
        subtitle: 'km/h',
        Icon: Lightning,
    },
    missionsByZone: {
        title: 'Emergency missions by zone',
        Icon: ChartBar,
    },
    corridors: {
        title: 'Top emergency corridors',
        Icon: TrafficSignal,
    },
    map: {
        title: 'City traffic hotspots',
        Icon: MapTrifold,
    },
    ai: {
        title: 'AI route insights',
        Icon: Sparkle,
    },
};

export const heatmapLegendSpec = [
    { label: 'High', swatch: 'bg-rose-500' },
    { label: 'Medium', swatch: 'bg-amber-400' },
    { label: 'Low', swatch: 'bg-emerald-500' },
];

export const speedBarColors = {
    fast: '#10b981',
    mid: '#f59e0b',
    slow: '#ef4444',
};

export const zoneBarFill = '#0f172a';

export const corridorTrafficSpec = {
    Severe: { textClass: 'text-rose-600', Icon: WarningOctagon },
    High: { textClass: 'text-orange-600', Icon: Warning },
    Medium: { textClass: 'text-amber-600', Icon: Info },
};

export const pageIcons = {
    loading: CircleNotch,
    emptyChart: ChartLine,
    routeArrow: ArrowRight,
    trend: TrendUp,
};

export const inferZoneFromDestination = (loc) => {
    if (!loc) return 'Unknown';
    const l = loc.toLowerCase();
    if (l.includes('andheri') || l.includes('cooper')) return 'Andheri';
    if (l.includes('bandra') || l.includes('lilavati')) return 'Bandra';
    if (l.includes('dadar') || l.includes('sion')) return 'Dadar/Sion';
    if (l.includes('colaba') || l.includes('cst') || l.includes('south')) return 'South Mumbai';
    if (l.includes('powai') || l.includes('hiranandani')) return 'Powai';
    if (l.includes('borivali') || l.includes('kandivali')) return 'Borivali';
    return 'Other Zones';
};

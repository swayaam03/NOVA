import {
    Flag,
    Clock,
    TrafficSignal,
    Lightning,
    ChartBar,
    CalendarBlank,
    Timer,
    CircleNotch,
    ArrowRight,
    TrendUp,
    MapPin,
    X,
    Ruler,
} from '@phosphor-icons/react';

export const missionSummaryStatSpec = [
    {
        id: 'total',
        label: 'Total missions',
        sublabel: 'Recorded',
        Icon: Flag,
        iconWrap: 'bg-slate-500/[0.12] text-slate-700 ring-1 ring-slate-500/20',
        valueKey: 'totalMissions',
        format: 'number',
    },
    {
        id: 'saved',
        label: 'Time saved',
        sublabel: 'Cumulative',
        Icon: Clock,
        iconWrap: 'bg-emerald-500/[0.12] text-emerald-700 ring-1 ring-emerald-500/20',
        valueKey: 'totalTimeSavedStr',
        format: 'text',
    },
    {
        id: 'signals',
        label: 'Avg signals cleared',
        sublabel: 'Per mission',
        Icon: TrafficSignal,
        iconWrap: 'bg-sky-500/[0.12] text-sky-700 ring-1 ring-sky-500/20',
        valueKey: 'avgSignals',
        format: 'number',
    },
    {
        id: 'fastest',
        label: 'Fastest response',
        sublabel: 'Shortest duration',
        Icon: Lightning,
        iconWrap: 'bg-violet-500/[0.12] text-violet-700 ring-1 ring-violet-500/20',
        valueKey: 'fastestResponse',
        format: 'number',
        suffix: ' min',
    },
];

export const missionFilterSpec = [
    { key: 'all', label: 'All time' },
    { key: '24h', label: 'Last 24 hours' },
    { key: '7d', label: 'Last 7 days' },
    { key: '30d', label: 'Last 30 days' },
];

export const missionChartSpec = {
    overTime: {
        title: 'Missions over time',
        subtitle: 'Last 7 active weekdays in data',
        Icon: CalendarBlank,
    },
    timeSaved: {
        title: 'Time saved per mission',
        subtitle: 'Latest 10 in list order',
        Icon: Timer,
    },
};

export const missionModalFieldSpec = [
    { label: 'Distance', valueKey: 'distance', suffix: ' km', Icon: Ruler },
    { label: 'Signals cleared', valueKey: 'signalsCleared', Icon: TrafficSignal },
    { label: 'Normal ETA', valueKey: 'normalETA', suffix: ' min', Icon: Clock },
    { label: 'Optimized ETA', valueKey: 'optimizedETA', suffix: ' min', Icon: Lightning, valueClass: 'text-emerald-700' },
];

export const pageIcons = {
    loading: CircleNotch,
    empty: ChartBar,
    route: ArrowRight,
    trend: TrendUp,
    close: X,
    location: MapPin,
};

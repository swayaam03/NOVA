import {
    Flag,
    Clock,
    Lightning,
    TrafficSignal,
    CalendarDots,
    ChartPieSlice,
    Timer,
    ChartBar,
    CircleNotch,
} from '@phosphor-icons/react';

export const performanceStatSpec = [
    {
        id: 'missions',
        title: 'Missions completed',
        sublabel: 'All-time total',
        Icon: Flag,
        iconWrap: 'bg-slate-500/[0.12] text-slate-700 ring-1 ring-slate-500/20',
        valueKey: 'totalMissions',
        format: 'number',
        valueClass: 'text-slate-900',
    },
    {
        id: 'timeSaved',
        title: 'Total time saved',
        sublabel: 'Cumulative estimate',
        Icon: Clock,
        iconWrap: 'bg-emerald-500/[0.12] text-emerald-700 ring-1 ring-emerald-500/20',
        valueKey: 'totalTimeSavedStr',
        format: 'text',
        valueClass: 'text-emerald-700',
    },
    {
        id: 'response',
        title: 'Avg response time',
        sublabel: 'Per mission',
        Icon: Lightning,
        iconWrap: 'bg-sky-500/[0.12] text-sky-700 ring-1 ring-sky-500/20',
        valueKey: 'avgResponseTime',
        format: 'number',
        suffix: ' min',
        valueClass: 'text-sky-700',
    },
    {
        id: 'signals',
        title: 'Signals cleared',
        sublabel: 'Network total',
        Icon: TrafficSignal,
        iconWrap: 'bg-violet-500/[0.12] text-violet-700 ring-1 ring-violet-500/20',
        valueKey: 'signalsCleared',
        format: 'number',
        valueClass: 'text-violet-700',
    },
];

export const performanceChartSpec = {
    missionsPerDay: {
        title: 'Missions per day',
        subtitle: 'By calendar date',
        Icon: CalendarDots,
    },
    severity: {
        title: 'Traffic severity encountered',
        subtitle: 'Derived from mission mix',
        Icon: ChartPieSlice,
    },
    eta: {
        title: 'ETA reduction',
        subtitle: 'Last 10 missions with ETA data',
        Icon: Timer,
    },
};

export const severityPieColors = ['#10B981', '#FBBF24', '#EF4444'];

export const performanceChartColors = {
    lineMissions: '#10B981',
    barNormal: '#9CA3AF',
    barOptimized: '#3B82F6',
    barSaved: '#10B981',
};

export const pageIcons = {
    loading: CircleNotch,
    empty: ChartBar,
};

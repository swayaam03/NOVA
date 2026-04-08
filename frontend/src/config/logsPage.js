import {
    Ambulance,
    ArrowsClockwise,
    ArrowRight,
    Broadcast,
    CheckCircle,
    CircleNotch,
    ClipboardText,
    Clock,
    MagnifyingGlass,
    PlugsConnected,
    Siren,
    Timer,
    TrafficSignal,
    TrendUp,
    X,
} from '@phosphor-icons/react';

export const logsPageIcons = {
    ambulance: Ambulance,
    arrowsClockwise: ArrowsClockwise,
    arrowRight: ArrowRight,
    broadcast: Broadcast,
    checkCircle: CheckCircle,
    circleNotch: CircleNotch,
    clipboardText: ClipboardText,
    clock: Clock,
    magnifyingGlass: MagnifyingGlass,
    plugs: PlugsConnected,
    siren: Siren,
    timer: Timer,
    trafficSignal: TrafficSignal,
    trendUp: TrendUp,
    x: X,
};

export const logsPageCopy = {
    title: 'Trip logs',
    subtitle: 'Real-time emergency mission tracking and admin logging',
    loadingLabel: 'Loading trip logs…',
    refresh: 'Refresh',
    searchPlaceholder: 'Search ambulance, mission ID, or route…',
    emptyHint: 'Trips appear here when missions start from Ambulance Routing.',
    footerShowing: (shown, total) => `Showing ${shown} of ${total} trips`,
    footerLive: 'Live via WebSocket',
    tableHeaders: [
        { id: 'ambulance', label: 'Ambulance ID' },
        { id: 'route', label: 'Route' },
        { id: 'status', label: 'Status' },
        { id: 'taken', label: 'Time taken' },
        { id: 'saved', label: 'Time saved' },
        { id: 'signals', label: 'Signals' },
        { id: 'date', label: 'Date' },
    ],
    modalSource: 'Source',
    modalDestination: 'Destination',
    modalDistance: 'Distance',
    modalSignals: 'Signals cleared',
    modalNormalEta: 'Normal ETA',
    modalOptimizedEta: 'Optimized ETA',
    modalTimeSaved: 'Total time saved',
    modalStarted: 'Started',
    modalEnded: 'Ended',
};

export const logsStatusFilters = [
    { key: 'all', label: 'All' },
    { key: 'ongoing', label: 'Ongoing' },
    { key: 'completed', label: 'Completed' },
];

export const logsSummaryCards = [
    {
        metric: 'total',
        label: 'Total trips',
        iconKey: 'ambulance',
        tileClass: 'bg-slate-50 text-sky-600 ring-1 ring-slate-100',
        valueClass: 'text-slate-900',
    },
    {
        metric: 'active',
        label: 'Active now',
        iconKey: 'broadcast',
        tileClass: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
        valueClass: 'text-amber-700',
    },
    {
        metric: 'timeSaved',
        label: 'Time saved',
        iconKey: 'clock',
        tileClass: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
        valueClass: 'text-emerald-700',
    },
    {
        metric: 'avgSignals',
        label: 'Avg signals',
        iconKey: 'trafficSignal',
        tileClass: 'bg-sky-50 text-sky-600 ring-1 ring-sky-100',
        valueClass: 'text-sky-700',
    },
];

export const logsToastUi = {
    started: {
        panelClass: 'border-amber-200/80 bg-amber-50/95 text-amber-950',
        iconKey: 'siren',
        iconClass: 'text-amber-600',
    },
    completed: {
        panelClass: 'border-emerald-200/80 bg-emerald-50/95 text-emerald-950',
        iconKey: 'checkCircle',
        iconClass: 'text-emerald-600',
    },
};

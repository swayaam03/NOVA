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
        tileClass: 'bg-sky-500/10 text-sky-500 ring-1 ring-sky-500/20',
        valueClass: 'text-sky-500',
    },
    {
        metric: 'active',
        label: 'Active now',
        iconKey: 'broadcast',
        tileClass: 'bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/20',
        valueClass: 'text-amber-500',
    },
    {
        metric: 'timeSaved',
        label: 'Time saved',
        iconKey: 'clock',
        tileClass: 'bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/20',
        valueClass: 'text-emerald-500',
    },
    {
        metric: 'avgSignals',
        label: 'Avg signals',
        iconKey: 'trafficSignal',
        tileClass: 'bg-indigo-500/10 text-indigo-500 ring-1 ring-indigo-500/20',
        valueClass: 'text-indigo-500',
    },
];

export const logsToastUi = {
    started: {
        panelClass: 'border-amber-500/20 bg-bg-elevated/95 text-text-primary',
        iconKey: 'siren',
        iconClass: 'text-amber-500',
    },
    completed: {
        panelClass: 'border-emerald-500/20 bg-bg-elevated/95 text-text-primary',
        iconKey: 'checkCircle',
        iconClass: 'text-emerald-500',
    },
};

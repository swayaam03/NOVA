import {
    Gear,
    Ambulance,
    TrafficSignal,
    ChartBar,
    Bell,
    Check,
    CircleNotch,
    FloppyDisk,
} from '@phosphor-icons/react';

export const settingsSectionHeaders = {
    system: {
        title: 'Core system settings',
        Icon: Gear,
        iconWrap: 'bg-slate-500/[0.12] text-slate-700 ring-1 ring-slate-500/20',
    },
    corridor: {
        title: 'Emergency corridor',
        Icon: Ambulance,
        iconWrap: 'bg-rose-500/[0.12] text-rose-700 ring-1 ring-rose-500/20',
    },
    traffic: {
        title: 'Traffic control',
        Icon: TrafficSignal,
        iconWrap: 'bg-amber-500/[0.12] text-amber-700 ring-1 ring-amber-500/20',
    },
    data: {
        title: 'Data & analytics',
        Icon: ChartBar,
        iconWrap: 'bg-sky-500/[0.12] text-sky-700 ring-1 ring-sky-500/20',
    },
    alerts: {
        title: 'Notifications',
        Icon: Bell,
        iconWrap: 'bg-violet-500/[0.12] text-violet-700 ring-1 ring-violet-500/20',
    },
};

export const settingsPageIcons = {
    saveIdle: FloppyDisk,
    saveBusy: CircleNotch,
    success: Check,
};

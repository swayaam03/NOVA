import {
    ClipboardText,
    Ambulance,
    CheckCircle,
    Brain,
    Mailbox,
    Heart,
    Car,
    PersonSimpleRun,
    Fire,
    Person,
    Stethoscope,
    MapPin,
    FirstAid,
    WarningCircle,
    Clock,
    Sparkle,
    ArrowRight,
    Cpu,
    ListBullets,
} from '@phosphor-icons/react';

export const illnessIcons = {
    'Heart Attack': Heart,
    'Accident': Car,
    'Breathing Issue': PersonSimpleRun,
    'Burns': Fire,
    'Pregnancy': Person,
    'Stroke': Brain,
    'Other': Stethoscope,
};

export const defaultIllnessIcon = Stethoscope;

export const statCardsSpec = [
    {
        id: 'pending',
        label: 'Pending',
        sublabel: 'Awaiting assignment',
        Icon: ClipboardText,
        iconWrap: 'bg-amber-500/[0.12] text-amber-600 ring-1 ring-amber-500/20',
    },
    {
        id: 'active',
        label: 'Active missions',
        sublabel: 'Accepted or en route',
        Icon: Ambulance,
        iconWrap: 'bg-sky-500/[0.12] text-sky-600 ring-1 ring-sky-500/20',
    },
    {
        id: 'fleet',
        label: 'Fleet available',
        sublabel: 'Ready units',
        Icon: CheckCircle,
        iconWrap: 'bg-emerald-500/[0.12] text-emerald-600 ring-1 ring-emerald-500/20',
        fraction: true,
    },
    {
        id: 'total',
        label: 'Total requests',
        sublabel: 'All time in view',
        Icon: ListBullets,
        iconWrap: 'bg-violet-500/[0.12] text-violet-600 ring-1 ring-violet-500/20',
    },
];

export const statusBadgeSpec = {
    PENDING: { bg: 'bg-amber-500/10 border border-amber-500/20', text: 'text-amber-500', dot: 'bg-amber-500', label: 'Pending' },
    ACCEPTED: { bg: 'bg-sky-500/10 border border-sky-500/20', text: 'text-sky-500', dot: 'bg-sky-500', label: 'Assigned' },
    EN_ROUTE: { bg: 'bg-sky-500/10 border border-sky-500/20', text: 'text-sky-500', dot: 'bg-sky-500', label: 'En route' },
    COMPLETED: { bg: 'bg-emerald-500/10 border border-emerald-500/20', text: 'text-emerald-500', dot: 'bg-emerald-500', label: 'Completed' },
    REJECTED: { bg: 'bg-red-500/10 border border-red-500/20', text: 'text-red-500', dot: 'bg-red-500', label: 'Rejected' },
};

export const trafficTone = {
    Low: 'text-emerald-600',
    Medium: 'text-amber-600',
    High: 'text-red-600',
};

export const pageIcons = {
    emptyList: Mailbox,
    emptyDetail: Cpu,
    recommendation: Sparkle,
    assign: CheckCircle,
    warn: WarningCircle,
    pickup: MapPin,
    hospital: FirstAid,
    route: ArrowRight,
    clock: Clock,
    fleetUnit: Ambulance,
};

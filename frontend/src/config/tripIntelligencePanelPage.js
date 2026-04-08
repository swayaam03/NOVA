export const tripStatusUi = {
    'Awaiting Dispatch': { dotClass: 'text-slate-400', textColor: 'text-slate-600', pulse: false },
    'Preparing Route...': { dotClass: 'text-amber-500', textColor: 'text-amber-700', pulse: false },
    'Dispatch Route Ready': { dotClass: 'text-sky-500', textColor: 'text-sky-700', pulse: false },
    'En Route': { dotClass: 'text-blue-500', textColor: 'text-blue-600', pulse: true },
    'Green Corridor Active': { dotClass: 'text-emerald-500', textColor: 'text-emerald-600', pulse: true },
    'Arrived': { dotClass: 'text-violet-500', textColor: 'text-violet-600', pulse: false },
};

export const tripTrafficDotClass = {
    HIGH: 'text-rose-500',
    MEDIUM: 'text-amber-500',
    LOW: 'text-emerald-500',
    default: 'text-slate-400',
};

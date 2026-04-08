import peopleLightLogo from '../assets/Light.png';
import {
    PaperPlaneTilt,
    CheckCircle,
    Ambulance,
    Hospital,
    MapPin,
    User,
    Stethoscope,
    Scroll,
    CircleNotch,
    XCircle,
    SignOut,
    EnvelopeSimple,
    UserCircle,
    Siren,
    Check,
    FirstAid,
    Clock,
    CaretDown,
    CaretUp,
    TrafficSignal,
    ArrowClockwise,
} from '@phosphor-icons/react';

export { peopleLightLogo };

export const peopleIllnessOptions = [
    'Heart Attack',
    'Accident',
    'Breathing Issue',
    'Burns',
    'Pregnancy',
    'Stroke',
    'Other',
];

export const peopleStatusSteps = [
    {
        key: 'PENDING',
        label: 'Request sent',
        hint: 'Waiting for an ambulance to accept…',
        Icon: PaperPlaneTilt,
        activeClass: 'bg-amber-500 text-white shadow-lg motion-safe:animate-pulse',
    },
    {
        key: 'ACCEPTED',
        label: 'Accepted',
        hint: 'Ambulance is preparing to depart',
        Icon: CheckCircle,
        activeClass: 'bg-sky-500 text-white shadow-lg motion-safe:animate-pulse',
    },
    {
        key: 'EN_ROUTE',
        label: 'On the way',
        hint: 'Ambulance is en route to you',
        Icon: Ambulance,
        activeClass: 'bg-emerald-500 text-white shadow-lg motion-safe:animate-pulse',
    },
    {
        key: 'COMPLETED',
        label: 'Arrived',
        hint: 'Ambulance has arrived',
        Icon: Hospital,
        activeClass: 'bg-emerald-600 text-white shadow-lg motion-safe:animate-pulse',
    },
];

export const peopleNavSpec = [
    { to: '/people', label: 'Request', Icon: Ambulance },
    { to: '/people/history', label: 'History', Icon: Scroll },
    { to: '/people/profile', label: 'Profile', Icon: UserCircle },
];

export const peopleFormLabels = {
    pickup: {
        title: 'Patient location',
        hint: 'Where responders should meet you',
        Icon: MapPin,
    },
    hospital: {
        title: 'Destination hospital',
        hint: 'Facility receiving the patient',
        Icon: Hospital,
    },
    patientName: {
        title: 'Patient name',
        hint: 'Full name for responders',
        Icon: User,
    },
    illness: {
        title: 'Emergency type',
        hint: 'Helps dispatch prioritize',
        Icon: Stethoscope,
    },
};

export const peoplePageIcons = {
    heroAmbulance: Ambulance,
    assignedUnit: Ambulance,
    submit: Siren,
    loading: CircleNotch,
    errorState: XCircle,
    emptyHistory: Ambulance,
    retry: ArrowClockwise,
    logout: SignOut,
    profileEmail: EnvelopeSimple,
    profileRole: UserCircle,
    historyClock: Clock,
    historyPickup: MapPin,
    historyHospital: FirstAid,
    historyChevronDown: CaretDown,
    historyChevronUp: CaretUp,
    historyAmbulance: Ambulance,
    historySignals: TrafficSignal,
    stepDone: Check,
};

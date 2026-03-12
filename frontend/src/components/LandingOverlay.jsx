import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const sectionsData = [
    {
        title: "Admin Control System",
        desc: "AI traffic monitoring, analytics, and system control.",
        border: "border-gray-900",
        features: [
            { text: "AI Traffic Monitoring", color: "bg-signal-red shadow-[0_0_12px_rgba(255,59,48,0.8)]" },
            { text: "Signal Optimization", color: "bg-signal-red shadow-[0_0_12px_rgba(255,59,48,0.8)]" },
            { text: "Data Analytics", color: "bg-signal-red shadow-[0_0_12px_rgba(255,59,48,0.8)]" }
        ]
    },
    {
        title: "Police Traffic Control",
        desc: "Traffic monitoring, congestion management, and emergency corridor preparation.",
        border: "border-yellow-500",
        features: [
            { text: "Traffic Monitoring", color: "bg-signal-yellow shadow-[0_0_12px_rgba(255,204,0,0.8)]" },
            { text: "Congestion Management", color: "bg-signal-yellow shadow-[0_0_12px_rgba(255,204,0,0.8)]" },
            { text: "Emergency Corridor Prep", color: "bg-signal-yellow shadow-[0_0_12px_rgba(255,204,0,0.8)]" }
        ]
    },
    {
        title: "Ambulance Emergency Routing",
        desc: "Green corridor routing, route optimization, and time saved.",
        border: "border-green-500",
        features: [
            { text: "Green Corridor Routing", color: "bg-signal-green shadow-[0_0_12px_rgba(52,199,89,0.8)]" },
            { text: "Route Optimization", color: "bg-signal-green shadow-[0_0_12px_rgba(52,199,89,0.8)]" },
            { text: "Time Saved Metrics", color: "bg-signal-green shadow-[0_0_12px_rgba(52,199,89,0.8)]" }
        ]
    }
];

const LandingOverlay = ({ section, setSection }) => {
    const navigate = useNavigate();
    
    const [activeSection, setActiveSection] = useState(section);
    const [animState, setAnimState] = useState('idle'); // 'exiting', 'entering', 'idle'

    useEffect(() => {
        if (section !== activeSection) {
            // Step 1: Slide old text left and fade out
            setAnimState('exiting');
            
            // Wait 300ms for exit out + 100ms idle wait = 400ms delay before entering
            setTimeout(() => {
                setActiveSection(section);
                setAnimState('entering');
                
                // Allow a tiny browser tick to apply 'entering' CSS before moving to 'idle'
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        setAnimState('idle');
                    });
                });
            }, 400);
        }
    }, [section, activeSection]);

    // Compute styles based on animState
    let containerStyle = {};
    if (animState === 'exiting') {
        containerStyle = { opacity: 0, transform: 'translateX(-20px)', transition: 'all 300ms ease-in-out' };
    } else if (animState === 'entering') {
        containerStyle = { opacity: 0, transform: 'translateX(20px)', transition: 'none' };
    } else {
        containerStyle = { opacity: 1, transform: 'translateX(0)', transition: 'all 400ms ease-out' };
    }

    const currentData = sectionsData[activeSection];

    // Added hover:scale-[1.15] (in standard tailwind, we can use 110 or arbitrary [1.15])
    return (
        <div style={{ width: '100%', height: '100%', color: '#111827' }} className="font-sans relative">
            
            {/* Top Navigation */}
            <div className="fixed top-0 w-full flex justify-between items-center px-10 py-6 z-50 pointer-events-auto bg-transparent">
                <div 
                    className="font-black text-2xl tracking-tighter cursor-pointer hover:opacity-80 transition-opacity" 
                    onClick={() => navigate('/')}
                >NOVA</div>
                
                <div className="hidden md:flex gap-10 text-sm font-semibold text-gray-400 capitalize">
                    <span className="hover:text-gray-900 cursor-pointer transition-colors">About</span>
                    <span className="hover:text-gray-900 cursor-pointer transition-colors">Contact</span>
                    <button onClick={() => navigate('/dashboard')} className="hover:text-gray-900 cursor-pointer transition-colors font-bold text-gray-900">SignIn / Login</button>
                </div>
            </div>

            {/* Vertically Centered Left Controls (Arrows + Indicators) */}
            <div className="absolute left-10 top-1/2 -translate-y-1/2 flex flex-col gap-6 pointer-events-auto z-50">
                <button 
                    onClick={() => setSection(Math.max(0, section - 1))} 
                    className={`p-4 rounded-full shadow-lg backdrop-blur-md transition-all duration-300 flex items-center justify-center w-14 h-14 ${section === 0 ? 'bg-white/40 text-gray-400 cursor-not-allowed border border-gray-100' : 'bg-white shadow-[0_8px_20px_rgba(0,0,0,0.1)] text-gray-900 hover:scale-[1.15] hover:shadow-[0_0_20px_rgba(0,0,0,0.15)] active:scale-95 border border-gray-200'}`}
                    disabled={section === 0 || animState !== 'idle'}
                    aria-label="Previous Section"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
                    </svg>
                </button>
                
                <div className="flex flex-col gap-4 font-bold text-sm ml-2 my-2 transition-all">
                    <div className={`flex items-center gap-3 transition-opacity duration-300 cursor-pointer ${section === 0 ? 'opacity-100 text-gray-900' : 'opacity-30 text-gray-500'}`} onClick={() => setSection(0)}>
                        <div className={`w-2 h-2 rounded-full ${section === 0 ? 'bg-red-500 shadow-[0_0_8px_rgba(255,59,48,0.8)] transform scale-125' : 'bg-gray-400'}`}></div>
                        Admin
                    </div>
                    <div className={`flex items-center gap-3 transition-opacity duration-300 cursor-pointer ${section === 1 ? 'opacity-100 text-gray-900' : 'opacity-30 text-gray-500'}`} onClick={() => setSection(1)}>
                        <div className={`w-2 h-2 rounded-full ${section === 1 ? 'bg-yellow-500 shadow-[0_0_8px_rgba(255,204,0,0.8)] transform scale-125' : 'bg-gray-400'}`}></div>
                        Police
                    </div>
                    <div className={`flex items-center gap-3 transition-opacity duration-300 cursor-pointer ${section === 2 ? 'opacity-100 text-gray-900' : 'opacity-30 text-gray-500'}`} onClick={() => setSection(2)}>
                        <div className={`w-2 h-2 rounded-full ${section === 2 ? 'bg-green-500 shadow-[0_0_8px_rgba(52,199,89,0.8)] transform scale-125' : 'bg-gray-400'}`}></div>
                        Ambulance
                    </div>
                </div>

                <button 
                    onClick={() => setSection(Math.min(2, section + 1))} 
                    className={`p-4 rounded-full shadow-lg backdrop-blur-md transition-all duration-300 flex items-center justify-center w-14 h-14 ${section === 2 ? 'bg-white/40 text-gray-400 cursor-not-allowed border border-gray-100' : 'bg-white shadow-[0_8px_20px_rgba(0,0,0,0.1)] text-gray-900 hover:scale-[1.15] hover:shadow-[0_0_20px_rgba(0,0,0,0.15)] active:scale-95 border border-gray-200'}`}
                    disabled={section === 2 || animState !== 'idle'}
                    aria-label="Next Section"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>

            {/* Sections Content Container - Absolute single rendering block guarantees no ghosting */}
            <div className="absolute inset-0 flex items-center justify-end pointer-events-none overflow-hidden" style={{ paddingRight: '15%' }}>
                
                <div style={containerStyle} className="max-w-md w-full pointer-events-auto relative">
                    {/* Aligned Arrow, we nudge it slightly to vertically align with title */}
                    <div className="hidden lg:flex items-center absolute -left-32 top-8 opacity-40">
                        <svg width="80" height="24" viewBox="0 0 80 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-900">
                            <line x1="80" y1="12" x2="4" y2="12" />
                            <polyline points="12 4 4 12 12 20" />
                        </svg>
                    </div>

                    <h1 className={`text-5xl font-black mb-6 tracking-tight text-gray-900 border-b-4 ${currentData.border} inline-block pb-2`}>
                        {currentData.title}
                    </h1>
                    <p className="text-gray-500 text-xl mb-10 leading-relaxed font-medium">
                        {currentData.desc}
                    </p>
                    <div className="space-y-6 font-semibold text-gray-600 text-xl tracking-wide">
                        {currentData.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-5">
                                <div className={`w-3.5 h-3.5 rounded-full ${feature.color}`}></div>
                                {feature.text}
                            </div>
                        ))}
                    </div>
                </div>

            </div>
            
        </div>
    );
};

export default LandingOverlay;

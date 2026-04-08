import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const sectionsData = [
    {
        title: "Admin Control System",
        desc: "Experience the pinnacle of city traffic supervision. A high-end, centralized command interface powered by deep neural networks.",
        action: "Get Started",
        features: [
            { label: "AI Traffic Monitoring", text: "Real-time analysis of vehicle density and flow dynamics." },
            { label: "Signal Optimization", text: "Autonomous phase adjustments to eliminate gridlocks." },
            { label: "Traffic Analytics", text: "Deep actionable insights and historical pattern tracking." },
            { label: "Emergency Coordination", text: "Preemptive green corridor generation for first responders." }
        ],
        accentColor: "red",
        glow: "rgba(255,59,48,0.8)"
    },
    {
        title: "Police Traffic Control",
        desc: "Real-time traffic supervision tools that help officers manage congestion and respond quickly to road incidents.",
        action: "Officer Portal",
        features: [
            { label: "Live Traffic Monitoring", text: "View real-time congestion levels across major roads." },
            { label: "Manual Signal Control", text: "Override signals instantly when necessary to manage flow." },
            { label: "Congestion Management", text: "Redirect traffic dynamically during heavy congestion." },
            { label: "Emergency Route Prep", text: "Assist in rapidly clearing routes for critical events." }
        ],
        accentColor: "yellow",
        glow: "rgba(255,204,0,0.8)"
    },
    {
        title: "Ambulance Routing",
        desc: "Smart emergency navigation that creates a green corridor to absolutely minimize ambulance travel and response time.",
        action: "Emergency Access",
        features: [
            { label: "Green Corridor Routing", text: "Turn signals green seamlessly along the ambulance route." },
            { label: "Fastest Route Detection", text: "Calculate the quickest path using real-time traffic data." },
            { label: "Signal Synchronization", text: "Coordinate multiple intersections for uninterrupted movement." },
            { label: "Time Saved Metrics", text: "Continuously track how much crucial time is saved." }
        ],
        accentColor: "green",
        glow: "rgba(52,199,89,0.8)"
    }
];

const LandingOverlay = ({ section, setSection }) => {
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState(section);
    const [animState, setAnimState] = useState('idle');

    useEffect(() => {
        if (section !== activeSection) {
            setAnimState('exiting');
            setTimeout(() => {
                setActiveSection(section);
                setAnimState('entering');
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        setAnimState('idle');
                    });
                });
            }, 400);
        }
    }, [section, activeSection]);

    let containerStyle = {};
    if (animState === 'exiting') {
        containerStyle = { opacity: 0, transform: 'translateY(-20px)', transition: 'all 300ms ease-in-out' };
    } else if (animState === 'entering') {
        containerStyle = { opacity: 0, transform: 'translateY(20px)', transition: 'none' };
    } else {
        containerStyle = { opacity: 1, transform: 'translateY(0)', transition: 'all 400ms cubic-bezier(0.16, 1, 0.3, 1)' };
    }

    const currentData = sectionsData[activeSection];
    
    // Maps for accent tailwind classes
    const highlightColors = {
        red: { dot: 'bg-red-500', selection: 'selection:bg-red-500', hoverText: 'hover:text-red-400' },
        yellow: { dot: 'bg-yellow-500', selection: 'selection:bg-yellow-500', hoverText: 'hover:text-yellow-400' },
        green: { dot: 'bg-green-500', selection: 'selection:bg-green-500', hoverText: 'hover:text-green-400' }
    };
    const highlight = highlightColors[currentData.accentColor];

    return (
        <div className={`w-full h-full text-white font-sans relative ${highlight.selection} selection:text-white transition-colors duration-500`}>
            
            {/* Top Navigation */}
            <div className="fixed top-0 w-full flex justify-between items-center px-8 md:px-16 py-8 z-50 pointer-events-auto bg-transparent">
                <div className="flex items-center gap-4 cursor-pointer group" onClick={() => navigate('/')}>
                    <span className="font-black text-2xl tracking-tighter text-white">NOVA</span>
                    <span className={`w-px h-5 bg-bg-secondary/20 inline-block transition-colors group-hover:${highlight.dot} group-hover:bg-opacity-50`}></span>
                    <span className="text-sm text-text-muted font-medium hidden sm:inline-block tracking-wide">Neural Optimization & Vision Analytics</span>
                </div>
                
                <div className="hidden md:flex gap-10 text-sm font-medium text-text-muted">
                    <span className="hover:text-white cursor-pointer transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-full after:origin-bottom-right after:scale-x-0 after:bg-bg-secondary after:transition-transform after:duration-300 hover:after:origin-bottom-left hover:after:scale-x-100">About</span>
                    <span className="hover:text-white cursor-pointer transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-full after:origin-bottom-right after:scale-x-0 after:bg-bg-secondary after:transition-transform after:duration-300 hover:after:origin-bottom-left hover:after:scale-x-100">Contact</span>
                    <button onClick={() => navigate('/login')} className={`text-white font-semibold transition-colors ${highlight.hoverText}`}>Sign In / Login</button>
                </div>
            </div>

            {/* Vertically Centered Left Controls */}
            <div className="absolute left-6 md:left-12 top-1/2 -translate-y-1/2 flex flex-col gap-6 pointer-events-auto z-50">
                <button 
                    onClick={() => setSection(Math.max(0, section - 1))} 
                    className={`p-3 rounded-full backdrop-blur-md transition-all duration-300 flex items-center justify-center w-12 h-12 border ${section === 0 ? 'bg-bg-secondary/5 border-border-base text-text-secondary cursor-not-allowed' : 'bg-black/50 border-border-base text-white hover:bg-bg-secondary hover:text-black active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.05)]'}`}
                    disabled={section === 0 || animState !== 'idle'}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
                    </svg>
                </button>
                
                <div className="flex flex-col gap-5 font-semibold text-xs tracking-widest uppercase ml-1 my-4">
                    <div className={`flex items-center gap-4 transition-all duration-500 cursor-pointer ${section === 0 ? 'opacity-100 text-white translate-x-2' : 'opacity-40 text-text-muted hover:opacity-70'}`} onClick={() => setSection(0)}>
                        <div className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${section === 0 ? 'bg-red-500 shadow-[0_0_10px_rgba(255,59,48,0.8)] scale-150' : 'bg-gray-600'}`}></div>
                        <span className="hidden sm:inline-block tracking-[0.2em]">Admin</span>
                    </div>
                    <div className={`flex items-center gap-4 transition-all duration-500 cursor-pointer ${section === 1 ? 'opacity-100 text-white translate-x-2' : 'opacity-40 text-text-muted hover:opacity-70'}`} onClick={() => setSection(1)}>
                        <div className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${section === 1 ? 'bg-yellow-500 shadow-[0_0_10px_rgba(255,204,0,0.8)] scale-150' : 'bg-gray-600'}`}></div>
                        <span className="hidden sm:inline-block tracking-[0.2em]">Police</span>
                    </div>
                    <div className={`flex items-center gap-4 transition-all duration-500 cursor-pointer ${section === 2 ? 'opacity-100 text-white translate-x-2' : 'opacity-40 text-text-muted hover:opacity-70'}`} onClick={() => setSection(2)}>
                        <div className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${section === 2 ? 'bg-green-500 shadow-[0_0_10px_rgba(52,199,89,0.8)] scale-150' : 'bg-gray-600'}`}></div>
                        <span className="hidden sm:inline-block tracking-[0.2em]">Emergency</span>
                    </div>
                </div>

                <button 
                    onClick={() => setSection(Math.min(2, section + 1))} 
                    className={`p-3 rounded-full backdrop-blur-md transition-all duration-300 flex items-center justify-center w-12 h-12 border ${section === 2 ? 'bg-bg-secondary/5 border-border-base text-text-secondary cursor-not-allowed' : 'bg-black/50 border-border-base text-white hover:bg-bg-secondary hover:text-black active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.05)]'}`}
                    disabled={section === 2 || animState !== 'idle'}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>

            {/* Split Layout Container */}
            <div className="absolute inset-0 flex items-center pt-20 pointer-events-none">
                
                {/* Right Side - Content */}
                <div className="w-full max-w-7xl mx-auto px-8 md:px-16 flex justify-end">
                    <div style={containerStyle} className="w-full md:w-1/2 pointer-events-auto flex flex-col justify-center">
                        
                        {/* Heading & CTA */}
                        <div className="mb-12">
                            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black mb-6 tracking-tighter text-white leading-[1.1]">
                                {currentData.title}
                            </h1>
                            <p className="text-text-muted text-lg md:text-xl mb-10 leading-relaxed font-light max-w-lg">
                                {currentData.desc}
                            </p>
                            <button 
                                onClick={() => navigate('/login')}
                                className="group relative px-8 py-4 bg-[#050505] text-white border border-border-base font-medium text-sm uppercase tracking-widest overflow-hidden transition-all duration-300 hover:bg-bg-secondary hover:text-black hover:border-white shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]"
                            >
                                <span className="relative z-10">{currentData.action}</span>
                            </button>
                        </div>

                        {/* Interactive Features */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                            {currentData.features.map((feature, idx) => (
                                <div 
                                    key={idx} 
                                    className="group p-5 rounded-2xl border border-border-base bg-bg-secondary/[0.01] backdrop-blur-sm transition-all duration-500 hover:bg-bg-secondary/[0.04] hover:border-border-base hover:-translate-y-1 hover:shadow-2xl cursor-default"
                                >
                                    <div className="flex items-center gap-4 mb-3">
                                        <div className={`w-2 h-2 rounded-full ${highlight.dot} bg-opacity-50 transition-all duration-500 group-hover:bg-opacity-100 group-hover:scale-150`} style={{ boxShadow: `0 0 0px ${currentData.glow}` }}>
                                            <div className="w-full h-full rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ boxShadow: `0 0 15px ${currentData.glow}` }}></div>
                                        </div>
                                        <h3 className="text-white font-semibold tracking-wide transition-transform duration-500 group-hover:translate-x-1">{feature.label}</h3>
                                    </div>
                                    <p className="text-text-secondary text-sm leading-relaxed pl-6 transition-colors duration-500 group-hover:text-gray-300 font-light">
                                        {feature.text}
                                    </p>
                                </div>
                            ))}
                        </div>

                    </div>
                </div>

            </div>
            
        </div>
    );
};

export default LandingOverlay;

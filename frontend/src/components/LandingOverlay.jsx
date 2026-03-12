import React from 'react';
import { useNavigate } from 'react-router-dom';

const Arrow = () => (
    <div className="hidden lg:flex items-center absolute -left-28 top-12 opacity-40">
        <svg width="80" height="24" viewBox="0 0 80 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-900">
            <line x1="80" y1="12" x2="4" y2="12" />
            <polyline points="12 4 4 12 12 20" />
        </svg>
    </div>
);

const LandingOverlay = ({ section, setSection }) => {
    const navigate = useNavigate();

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
                    <button onClick={() => navigate('/dashboard')} className="hover:text-gray-900 cursor-pointer transition-colors font-bold text-gray-900">SignIn/Login</button>
                </div>
            </div>

            {/* Vertically Centered Left Arrows */}
            <div className="absolute left-10 top-1/2 -translate-y-1/2 flex flex-col gap-6 pointer-events-auto z-50">
                <button
                    onClick={() => setSection(Math.max(0, section - 1))}
                    className={`p-4 rounded-full shadow-lg backdrop-blur-md transition-all duration-300 flex items-center justify-center w-14 h-14 ${section === 0 ? 'bg-white/40 text-gray-400 cursor-not-allowed border border-gray-100' : 'bg-white shadow-[0_4px_16px_rgba(0,0,0,0.1)] text-gray-900 hover:scale-110 active:scale-95 border border-gray-200'}`}
                    disabled={section === 0}
                    aria-label="Previous Section"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
                    </svg>
                </button>
                <button
                    onClick={() => setSection(Math.min(2, section + 1))}
                    className={`p-4 rounded-full shadow-lg backdrop-blur-md transition-all duration-300 flex items-center justify-center w-14 h-14 ${section === 2 ? 'bg-white/40 text-gray-400 cursor-not-allowed border border-gray-100' : 'bg-white shadow-[0_4px_16px_rgba(0,0,0,0.1)] text-gray-900 hover:scale-110 active:scale-95 border border-gray-200'}`}
                    disabled={section === 2}
                    aria-label="Next Section"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>

            {/* Sections Content Container */}
            <div className="absolute inset-0 flex items-center justify-end pointer-events-none overflow-hidden" style={{ paddingRight: '15%' }}>

                {/* Section 1: Admin */}
                <div className={`max-w-md w-full absolute transition-all duration-1000 ease-in-out pointer-events-auto delay-100 ${section === 0 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12 pointer-events-none'}`}>
                    <Arrow />
                    <h1 className="text-5xl font-black mb-6 tracking-tight text-gray-900 border-b-4 border-gray-900 inline-block pb-2">Admin Control System</h1>
                    <p className="text-gray-500 text-xl mb-8 leading-relaxed font-medium">
                        AI traffic monitoring, analytics, and system control.
                    </p>
                    <div className="space-y-4 font-semibold text-gray-600 text-xl tracking-wide mt-6">
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-signal-red shadow-[0_0_12px_rgba(255,59,48,0.8)]"></div>
                            AI Traffic Monitoring
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-signal-red shadow-[0_0_12px_rgba(255,59,48,0.8)]"></div>
                            Signal Optimization
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-signal-red shadow-[0_0_12px_rgba(255,59,48,0.8)]"></div>
                            Data Analytics
                        </div>
                    </div>
                </div>

                {/* Section 2: Police */}
                <div className={`max-w-md w-full absolute transition-all duration-1000 ease-in-out pointer-events-auto delay-100 ${section === 1 ? 'opacity-100 translate-y-0' : section < 1 ? 'opacity-0 translate-y-12 pointer-events-none' : 'opacity-0 -translate-y-12 pointer-events-none'}`}>
                    <Arrow />
                    <h1 className="text-5xl font-black mb-6 tracking-tight text-gray-900 border-b-4 border-yellow-500 inline-block pb-2">Police Traffic Control</h1>
                    <p className="text-gray-500 text-xl mb-8 leading-relaxed font-medium">
                        Traffic monitoring, congestion management, and emergency corridor preparation.
                    </p>
                    <div className="space-y-4 font-semibold text-gray-600 text-xl tracking-wide mt-6">
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-signal-yellow shadow-[0_0_12px_rgba(255,204,0,0.8)]"></div>
                            Traffic Monitoring
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-signal-yellow shadow-[0_0_12px_rgba(255,204,0,0.8)]"></div>
                            Congestion Management
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-signal-yellow shadow-[0_0_12px_rgba(255,204,0,0.8)]"></div>
                            Emergency Corridor Prep
                        </div>
                    </div>
                </div>

                {/* Section 3: Ambulance */}
                <div className={`max-w-md w-full absolute transition-all duration-1000 ease-in-out pointer-events-auto delay-100 ${section === 2 ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-12 pointer-events-none'}`}>
                    <Arrow />
                    <h1 className="text-5xl font-black mb-6 tracking-tight text-gray-900 border-b-4 border-green-500 inline-block pb-2">Ambulance Emergency Routing</h1>
                    <p className="text-gray-500 text-xl mb-8 leading-relaxed font-medium">
                        Green corridor routing, route optimization, and time saved.
                    </p>
                    <div className="space-y-4 font-semibold text-gray-600 text-xl tracking-wide mt-6">
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-signal-green shadow-[0_0_12px_rgba(52,199,89,0.8)]"></div>
                            Green Corridor Routing
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-signal-green shadow-[0_0_12px_rgba(52,199,89,0.8)]"></div>
                            Route Optimization
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full bg-signal-green shadow-[0_0_12px_rgba(52,199,89,0.8)]"></div>
                            Time Saved Metrics
                        </div>
                    </div>
                </div>

            </div>

        </div>
    );
};

export default LandingOverlay;

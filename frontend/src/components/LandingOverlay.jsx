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

const LandingOverlay = () => {
    const navigate = useNavigate();

    return (
        <div style={{ width: '100%', height: '350vh', pointerEvents: 'none', color: '#111827' }} className="font-sans">
            
            {/* Top Navigation */}
            <div className="fixed top-0 w-full flex justify-between items-center px-10 py-6 z-50 pointer-events-auto bg-transparent">
                <div 
                    className="font-black text-2xl tracking-tighter cursor-pointer hover:opacity-80 transition-opacity" 
                    onClick={() => navigate('/')}
                >NOVA</div>
                
                <div className="hidden md:flex gap-10 text-sm font-semibold text-gray-400 capitalize">
                    <span className="hover:text-gray-900 cursor-pointer transition-colors">About</span>
                    <span className="hover:text-gray-900 cursor-pointer transition-colors">Contact</span>
                    <span className="hover:text-gray-900 cursor-pointer transition-colors">Members</span>
                </div>
                
                <div>
                    <button 
                        onClick={() => navigate('/login')}
                        className="text-sm font-bold uppercase tracking-wider text-gray-500 hover:text-gray-900 transition-colors"
                    >
                        Login / Signup
                    </button>
                </div>
            </div>

            {/* Section 1: Admin */}
            <section style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '15%', position: 'relative' }}>
                <div className="max-w-md w-full relative pointer-events-auto mt-20">
                    <Arrow />
                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Role Overview</h2>
                    <h1 className="text-6xl font-black mb-6 tracking-tight text-gray-900">Admin</h1>
                    <p className="text-gray-500 text-lg mb-8 leading-relaxed font-medium">
                        Complete control over the urban grid. Optimize traffic flow, monitor intersections in real-time, and leverage AI for predictive analytics.
                    </p>
                    <div className="space-y-4 font-semibold text-gray-700">
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-red shadow-[0_0_8px_rgba(255,59,48,0.8)]"></div>
                            Traffic monitoring
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-red shadow-[0_0_8px_rgba(255,59,48,0.8)]"></div>
                            AI vehicle detection
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-red shadow-[0_0_8px_rgba(255,59,48,0.8)]"></div>
                            Signal optimization
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-red shadow-[0_0_8px_rgba(255,59,48,0.8)]"></div>
                            Traffic analytics
                        </div>
                    </div>
                </div>
            </section>

            {/* Section 2: Police */}
            <section style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '15%', position: 'relative' }}>
                <div className="max-w-md w-full relative pointer-events-auto">
                    <Arrow />
                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Role Overview</h2>
                    <h1 className="text-6xl font-black mb-6 tracking-tight text-gray-900">Police</h1>
                    <p className="text-gray-500 text-lg mb-8 leading-relaxed font-medium">
                        Instant authority on the ground. Coordinate emergency road clearances and maintain communication with a comprehensive view of city congestion.
                    </p>
                    <div className="space-y-4 font-semibold text-gray-700">
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-yellow shadow-[0_0_8px_rgba(255,204,0,0.8)]"></div>
                            Traffic coordination
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-yellow shadow-[0_0_8px_rgba(255,204,0,0.8)]"></div>
                            Emergency road clearance
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-yellow shadow-[0_0_8px_rgba(255,204,0,0.8)]"></div>
                            Real-time communication
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-yellow shadow-[0_0_8px_rgba(255,204,0,0.8)]"></div>
                            Manual signal override
                        </div>
                    </div>
                </div>
            </section>

            {/* Section 3: Ambulance */}
            <section style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '15%', position: 'relative' }}>
                <div className="max-w-md w-full relative pointer-events-auto">
                    <Arrow />
                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Role Overview</h2>
                    <h1 className="text-6xl font-black mb-6 tracking-tight text-gray-900">Ambulance</h1>
                    <p className="text-gray-500 text-lg mb-8 leading-relaxed font-medium">
                        Every second counts. Automatically generate green corridors, bypass traffic, and secure the fastest route to critical care.
                    </p>
                    <div className="space-y-4 font-semibold text-gray-700">
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-green shadow-[0_0_8px_rgba(52,199,89,0.8)]"></div>
                            Emergency routing
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-green shadow-[0_0_8px_rgba(52,199,89,0.8)]"></div>
                            Green corridor generation
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-green shadow-[0_0_8px_rgba(52,199,89,0.8)]"></div>
                            ETA optimization
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-signal-green shadow-[0_0_8px_rgba(52,199,89,0.8)]"></div>
                            Mission tracking
                        </div>
                    </div>
                </div>
            </section>

            {/* Minimal Footer */}
            <footer className="w-full bg-white/60 backdrop-blur-3xl border-t border-gray-100 py-16 px-10 pointer-events-auto flex flex-col items-center justify-center align-bottom" style={{ height: '50vh' }}>
                <h3 className="text-2xl font-black text-gray-900 tracking-widest mb-4 uppercase">NOVA</h3>
                <p className="text-gray-500 max-w-lg mx-auto text-center mb-10 font-medium leading-relaxed">
                    Neural Optimization & Vision Analytics. A next-generation smart city traffic management and emergency routing solution.
                </p>
                <button 
                    onClick={() => navigate('/dashboard')}
                    className="bg-gray-900 text-white font-bold uppercase tracking-wider px-10 py-4 rounded-xl shadow-[0_12px_24px_rgba(0,0,0,0.15)] hover:bg-gray-800 hover:shadow-[0_16px_30px_rgba(0,0,0,0.2)] hover:-translate-y-1 transition-all duration-300"
                >
                    Launch Dashboard
                </button>
                
                <div className="mt-16 w-full max-w-5xl flex flex-col md:flex-row justify-between items-center text-sm text-gray-400 font-medium border-t border-gray-100 pt-8">
                    <div className="flex flex-col mb-6 md:mb-0 space-y-1 text-center md:text-left">
                        <span className="font-bold text-gray-500 mb-1">Members</span>
                        <span>Swayam Kundurkur</span>
                        <span>Joshua Manjaly</span>
                        <span>Ronil Kirtikar</span>
                        <span>Sloni Fernandes</span>
                    </div>
                    
                    <div className="flex flex-col text-center mb-6 md:mb-0 space-y-1">
                        <span className="font-bold text-gray-500 mb-1">About</span>
                        <span>Project Documentation</span>
                        <span>Architecture Details</span>
                    </div>
                    
                    <div className="flex flex-col text-center md:text-right space-y-1">
                        <span className="font-bold text-gray-500 mb-1">Contact</span>
                        <span>novaproject@example.com</span>
                        <span>+91 9990001010</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingOverlay;

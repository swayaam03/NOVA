import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingOverlay = () => {
    const navigate = useNavigate();

    return (
        <div style={{ width: '100%', height: '300vh', pointerEvents: 'none' }}>
            {/* Section 1: Admin */}
            <section style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '10%', pointerEvents: 'auto' }}>
                <div className="text-white max-w-md bg-black/40 backdrop-blur-md p-8 rounded-3xl border border-white/10 shadow-2xl">
                    <h2 className="text-5xl font-black mb-4 tracking-tighter text-signal-red glow-text" style={{ textShadow: '0 0 20px rgba(255, 59, 48, 0.5)' }}>NOVA Admin</h2>
                    <p className="text-gray-300 text-lg mb-6 leading-relaxed">
                        Complete control over the urban grid. Optimize traffic flow, monitor intersections in real-time, and leverage AI for predictive analytics.
                    </p>
                    <ul className="text-gray-400 space-y-3 font-semibold mb-8">
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-red"></div> Traffic monitoring</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-red"></div> AI vehicle detection</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-red"></div> Signal optimization</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-red"></div> Traffic analytics</li>
                    </ul>
                </div>
            </section>

            {/* Section 2: Police */}
            <section style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', paddingLeft: '10%', pointerEvents: 'auto' }}>
                <div className="text-white max-w-md bg-black/40 backdrop-blur-md p-8 rounded-3xl border border-white/10 shadow-2xl">
                    <h2 className="text-5xl font-black mb-4 tracking-tighter text-signal-yellow glow-text" style={{ textShadow: '0 0 20px rgba(255, 204, 0, 0.5)' }}>Traffic Police</h2>
                    <p className="text-gray-300 text-lg mb-6 leading-relaxed">
                        Instant authority on the ground. Coordinate emergency road clearances and maintain communication with a comprehensive view of city congestion.
                    </p>
                    <ul className="text-gray-400 space-y-3 font-semibold mb-8">
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-yellow"></div> Traffic coordination</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-yellow"></div> Emergency road clearance</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-yellow"></div> Real-time communication</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-yellow"></div> Manual signal override</li>
                    </ul>
                </div>
            </section>

            {/* Section 3: Ambulance & Footer */}
            <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', pointerEvents: 'auto' }}>
                
                {/* Main Content */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '10%' }}>
                    <div className="text-white max-w-md bg-black/40 backdrop-blur-md p-8 rounded-3xl border border-white/10 shadow-2xl mt-12">
                        <h2 className="text-5xl font-black mb-4 tracking-tighter text-signal-green glow-text" style={{ textShadow: '0 0 20px rgba(52, 199, 89, 0.5)' }}>Ambulance</h2>
                        <p className="text-gray-300 text-lg mb-6 leading-relaxed">
                            Every second counts. Automatically generate green corridors, bypass traffic, and secure the fastest route to critical care.
                        </p>
                        <ul className="text-gray-400 space-y-3 font-semibold mb-8">
                            <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-green"></div> Emergency routing</li>
                            <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-green"></div> Green corridor generation</li>
                            <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-green"></div> ETA optimization</li>
                            <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-signal-green"></div> Mission tracking</li>
                        </ul>
                    </div>
                </div>

                {/* Footer Section (appears at the very end of the scroll) */}
                <div className="w-full bg-black/80 backdrop-blur-xl border-t border-white/10 p-12 text-center" style={{ marginTop: 'auto' }}>
                    <h3 className="text-3xl font-black text-white tracking-widest mb-4">NOVA</h3>
                    <p className="text-gray-400 max-w-2xl mx-auto mb-8">
                        Neural Optimization & Vision Analytics. A next-generation smart city traffic management and emergency routing solution.
                    </p>
                    <button 
                        onClick={() => navigate('/dashboard')}
                        className="bg-white text-black font-black uppercase tracking-widest px-10 py-4 rounded-full shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(255,255,255,0.5)] hover:scale-105 transition-all duration-300"
                    >
                        Launch Dashboard
                    </button>
                    
                    <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-gray-500 text-sm max-w-4xl mx-auto">
                        <p>© 2026 NOVA Project. All rights reserved.</p>
                        <div className="flex gap-6 mt-4 md:mt-0">
                            <span className="hover:text-white cursor-pointer transition-colors">Team Members</span>
                            <span className="hover:text-white cursor-pointer transition-colors">Contact Information</span>
                            <span className="hover:text-white cursor-pointer transition-colors">GitHub</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LandingOverlay;

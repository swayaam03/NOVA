import React, { useState } from 'react';

const SignalStatusPanel = () => {
    const [aiMode, setAiMode] = useState(true);

    return (
        <div className="h-full rounded-3xl bg-card shadow-modern p-6 flex flex-col justify-between">
            <div>
                <h2 className="text-xl font-bold text-gray-900 mb-6 tracking-tight">Signal Control</h2>

                <div className="flex flex-col items-center gap-6 py-8 px-4 rounded-3xl bg-btn-flat">
                    {/* Traffic Light */}
                    <div className="w-20 bg-gray-900 rounded-full p-4 flex flex-col gap-4 shadow-lg shrink-0">
                        <div className="w-12 h-12 rounded-full bg-white/5"></div>
                        <div className="w-12 h-12 rounded-full bg-signal-yellow shadow-[0_0_20px_rgba(255,204,0,0.5)] relative overflow-hidden">
                            <div className="absolute inset-0 bg-white/30 rounded-full"></div>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-white/5"></div>
                    </div>

                    {/* Timer */}
                    <div className="text-5xl font-bold text-gray-900 mt-2 flex items-baseline tracking-tighter">
                        14<span className="text-xl text-gray-500 ml-1 font-medium">s</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-3 mt-6">
                <div className="p-4 rounded-2xl bg-btn-flat flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-500 tracking-wide">Active Lane</span>
                    <span className="text-lg font-bold text-gray-900">Lane 2</span>
                </div>

                <div
                    onClick={() => setAiMode(!aiMode)}
                    className={`p-4 rounded-2xl flex justify-between items-center cursor-pointer transition-all ${aiMode ? 'bg-gray-900 text-white shadow-lg' : 'bg-btn-flat text-gray-900'}`}
                >
                    <span className={`text-sm font-medium tracking-wide ${aiMode ? 'text-gray-300' : 'text-gray-500'}`}>AI Mode</span>

                    <div className={`w-12 h-6 rounded-full p-1 flex transition-colors duration-300 ${aiMode ? 'bg-signal-green justify-end' : 'bg-gray-300 justify-start'}`}>
                        <div className="w-4 h-4 rounded-full bg-white shadow-sm"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignalStatusPanel;

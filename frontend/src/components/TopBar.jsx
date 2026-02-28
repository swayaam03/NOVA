import React from 'react';

const TopBar = () => {
    return (
        <nav className="w-full flex justify-between items-center py-4 px-6 rounded-3xl bg-card shadow-modern">
            <div className="flex items-center gap-3">
                <div className="text-2xl font-bold tracking-tight text-gray-900 pr-4 border-r border-gray-200">NOVA</div>
                <div className="text-sm font-medium text-gray-400 tracking-wide truncate max-wxs md:max-w-none">
                    Neural Optimization & Vision Analytics
                </div>
            </div>

            <div className="flex items-center gap-6">
                <div className="hidden md:block text-gray-500 font-medium px-5 py-2 rounded-full bg-btn-flat">
                    10:48 AM
                </div>

                <div className="flex items-center gap-3">
                    <button className="w-11 h-11 rounded-full bg-btn-flat flex items-center justify-center text-gray-600 hover:bg-gray-200 transition-colors relative">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                        </svg>
                        <div className="absolute top-0 right-0 w-3 h-3 bg-signal-red rounded-full border-2 border-card"></div>
                    </button>
                    <div className="w-11 h-11 rounded-full bg-gray-900 flex items-center justify-center font-bold text-white shadow-sm">
                        AD
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default TopBar;

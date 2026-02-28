import React from 'react';

const TopBar = () => {
  return (
    <nav className="w-full flex justify-between items-center py-4 px-6 rounded-3xl bg-card shadow-modern border border-white/50 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <div className="text-2xl font-black tracking-tight text-gray-800 pr-5 border-r-2 border-gray-200">NOVA</div>
        <div className="text-sm font-semibold text-gray-500 tracking-wide uppercase">
          Neural Optimization & Vision Analytics
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center justify-center text-sm font-bold text-gray-600 px-5 py-2.5 rounded-2xl bg-btn-flat shadow-inner border border-gray-100">
          10:48 AM
        </div>

        <div className="flex items-center gap-3">
          <button className="w-12 h-12 rounded-2xl bg-card shadow-modern flex items-center justify-center text-gray-600 hover:text-signal-red transition-colors relative border border-white/60">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
            <div className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-signal-red rounded-full border-2 border-card"></div>
          </button>
          <div className="w-12 h-12 rounded-2xl bg-gray-900 border-2 border-white shadow-modern flex items-center justify-center font-bold text-white text-sm">
            AD
          </div>
        </div>
      </div>
    </nav>
  );
};

export default TopBar;

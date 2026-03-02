import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const TopBar = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  return (
    <nav className="w-full flex justify-between items-center py-4 px-6 rounded-3xl bg-card shadow-modern border border-white/50 backdrop-blur-sm relative z-50">
      <div className="flex items-center gap-4">
        <div className="text-2xl font-black tracking-tight text-gray-800 pr-5 border-r-2 border-gray-200">NOVA</div>
        <div className="text-sm font-semibold text-gray-500 tracking-wide uppercase">
          Neural Optimization & Vision Analytics
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Right Group: Time, 3D View, Notifications & Profile */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/city-view')}
            className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-full font-bold text-sm tracking-wide shadow-md hover:shadow-lg transition-all border border-blue-400/30"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            3D City View
          </button>

          <div className="bg-gray-100 rounded-full py-2 px-4 shadow-inner border border-gray-200">
            <span className="text-sm font-bold text-gray-600">{time}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 relative">
          <button className="w-12 h-12 rounded-2xl bg-card shadow-modern flex items-center justify-center text-gray-600 hover:text-signal-red transition-colors relative border border-white/60">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
            <div className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-signal-red rounded-full border-2 border-card"></div>
          </button>

          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-12 h-12 rounded-2xl bg-gray-900 border-2 border-white shadow-modern flex items-center justify-center font-bold text-white text-sm uppercase hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 focus:outline-none"
          >
            {user?.email ? user.email.substring(0, 2) : 'US'}
          </button>

          {isDropdownOpen && (
            <div className="absolute top-[120%] right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-[9999] opacity-100 visible">
              <div className="px-4 py-3 border-b border-gray-50 mb-1 bg-gray-50/50 rounded-t-xl">
                <p className="text-sm font-bold text-gray-800 truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 truncate font-medium mt-0.5">{user?.email || 'user@nova.com'}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left font-semibold mt-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default TopBar;

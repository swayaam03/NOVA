import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon } from '@phosphor-icons/react';
import { useTheme } from '../context/ThemeContext';

const TopBar = () => {
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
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
    <nav className="w-full flex justify-between items-center py-4 px-6 rounded-3xl bg-bg-glass shadow-modern border border-border-base backdrop-blur-md relative z-[9999] transition-all duration-300">
      <div className="flex items-center gap-3">
        <span className="font-black text-[24px] text-text-primary tracking-[-0.02em]">NOVA</span>
        <span className="w-[1px] h-[16px] bg-text-muted opacity-30 inline-block" />
        <span className="text-[18px] text-text-secondary font-medium">Neural Optimization &amp; Vision Analytics</span>
      </div>

      <div className="flex items-center gap-6">
        {/* Right Group: Time, Notifications & Profile */}
        <div className="flex items-center gap-3">
          <div className="bg-bg-elevated rounded-full py-2 px-4 shadow-inner border border-border-base">
            <span className="text-sm font-bold text-text-secondary">{time}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 relative">
          {/* Theme Toggle Button */}
          <button 
            onClick={toggleTheme}
            className="w-12 h-12 rounded-2xl bg-bg-secondary shadow-modern flex items-center justify-center text-text-secondary hover:text-text-primary hover:-translate-y-0.5 transition-all outline-none"
          >
            {theme === 'dark' ? <Sun weight="duotone" className="h-6 w-6 text-amber-400" /> : <Moon weight="duotone" className="h-6 w-6 text-indigo-500" />}
          </button>

          <button className="w-12 h-12 rounded-2xl bg-bg-secondary shadow-modern flex items-center justify-center text-text-secondary hover:text-accent-red hover:-translate-y-0.5 transition-all outline-none relative border border-border-base">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
            <div className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-accent-red rounded-full border-2 border-bg-secondary shadow-[var(--shadow-glow-red)]"></div>
          </button>

          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-12 h-12 rounded-2xl bg-bg-elevated border-2 border-border-base shadow-modern flex items-center justify-center font-bold text-text-primary text-sm uppercase hover:opacity-90 hover:-translate-y-0.5 transition-all focus:outline-none"
          >
            {user?.email ? user.email.substring(0, 2) : 'US'}
          </button>

          {isDropdownOpen && (
            <div className="absolute top-[120%] right-0 mt-2 w-56 bg-bg-secondary rounded-xl shadow-2xl border border-border-base py-2 z-[9999] opacity-100 visible">
              <div className="px-4 py-3 border-b border-border-base mb-1 bg-bg-elevated rounded-t-xl">
                <p className="text-sm font-bold text-text-primary truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-text-muted truncate font-medium mt-0.5">{user?.email || 'user@nova.com'}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-accent-red hover:bg-bg-elevated transition-colors text-left font-semibold mt-1"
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

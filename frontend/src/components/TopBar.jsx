import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Bell, Info } from '@phosphor-icons/react';
import { useTheme } from '../context/ThemeContext';
import socket from '../services/socket';
import { apiUrl, authHeaders } from '../services/api';

const TopBar = () => {
  const { logout, user, token } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  // Notifications state
  const [notifications, setNotifications] = useState([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch pending requests and listen to socket for new ones
  useEffect(() => {
    if (!token) return;

    const fetchPending = async () => {
      try {
        const res = await fetch(apiUrl('/api/requests/pending'), {
          headers: authHeaders(token)
        });
        if (res.ok) {
          const data = await res.json();
          setNotifications(data);
        }
      } catch (err) {
        console.error('Failed to fetch pending requests for notifications:', err);
      }
    };
    
    fetchPending();

    const handleNewRequest = (request) => {
      setNotifications(prev => [request, ...prev]);
    };

    socket.on('request:new', handleNewRequest);

    return () => {
      socket.off('request:new', handleNewRequest);
    };
  }, [token]);

  // Close dropdowns if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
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

          {/* Notifications Dropdown Container */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="w-12 h-12 rounded-2xl bg-bg-secondary shadow-modern flex items-center justify-center text-text-secondary hover:text-accent-red hover:-translate-y-0.5 transition-all outline-none border border-border-base relative"
            >
              <Bell weight="fill" className="h-5 w-5" />
              {notifications.length > 0 && (
                <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-accent-red rounded-full border-2 border-bg-secondary shadow-[var(--shadow-glow-red)]"></div>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute top-[120%] right-0 mt-2 w-80 bg-bg-secondary rounded-xl shadow-2xl border border-border-base py-2 z-[9999] opacity-100 visible flex flex-col max-h-[400px]">
                <div className="px-4 py-3 border-b border-border-base mb-1 bg-bg-elevated rounded-t-xl flex justify-between items-center shrink-0">
                  <p className="text-sm font-bold text-text-primary">Notifications</p>
                  {notifications.length > 0 && (
                     <span className="text-xs font-bold bg-accent-red/20 text-accent-red px-2 py-0.5 rounded-full">
                       {notifications.length} New
                     </span>
                  )}
                </div>
                
                <div className="overflow-y-auto flex-1 p-2 space-y-2 relative scrollbar-hide">
                  {notifications.length > 0 ? (
                    notifications.map((notif, idx) => (
                      <div key={notif._id || idx} className="p-3 bg-bg-elevated rounded-lg border border-border-base hover:border-accent-red/50 transition-colors">
                        <div className="flex items-start justify-between">
                          <p className="text-xs font-semibold text-accent-red uppercase tracking-wider mb-1">Ambulance Request</p>
                          <span className="text-[10px] text-text-muted">{new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-sm text-text-primary font-medium truncate">{notif.patientName} - {notif.illness}</p>
                        <p className="text-xs text-text-secondary mt-1 line-clamp-2">
                          <span className="font-semibold text-text-primary">From:</span> {notif.pickupLocation} <br/>
                          <span className="font-semibold text-text-primary">To:</span> {notif.hospital}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center">
                      <Info className="h-6 w-6 text-text-muted mx-auto mb-2" />
                      <p className="text-sm text-text-secondary font-medium">No new notifications</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setIsDropdownOpen(!isDropdownOpen);
                setIsNotifOpen(false);
              }}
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
      </div>
    </nav>
  );
};

export default TopBar;

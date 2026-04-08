import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
    SquaresFour, 
    NavigationArrow, 
    ChartLineUp, 
    Hospital, 
    ShieldWarning, 
    Receipt,
    TerminalWindow, 
    Gear, 
    ClockCounterClockwise,
    Compass,
    List,
    X,
    CaretLeft
} from '@phosphor-icons/react';

const Sidebar = ({ role: propRole, isCollapsed, setIsCollapsed }) => {
    const { role: authRole } = useAuth();
    const { theme } = useTheme();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const activeRole = (propRole || authRole || '').toLowerCase();
    const isAdmin = ['admin', 'traffic police'].includes(activeRole);

    const location = useLocation();

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const adminTabs = [
        { name: 'Dashboard', path: '/dashboard', icon: SquaresFour },
        { name: 'Dispatch', path: '/dispatch', icon: NavigationArrow },
        { name: 'Analytics', path: '/analytics', icon: ChartLineUp },
        { name: 'Hospitals', path: '/hospitals', icon: Hospital },
        { name: 'Violations', path: '/violations', icon: ShieldWarning },
        { name: 'Challans', path: '/challans', icon: Receipt },
        { name: 'Logs', path: '/logs', icon: TerminalWindow },
        { name: 'Settings', path: '/settings', icon: Gear }
    ];

    const ambulanceTabs = [
        { name: 'Dashboard', path: '/dashboard', icon: SquaresFour },
        { name: 'Dispatch', path: '/dispatch', icon: NavigationArrow },
        { name: 'Performance', path: '/performance', icon: ChartLineUp },
        { name: 'Mission History', path: '/mission-history', icon: ClockCounterClockwise },
        { name: 'Hospitals', path: '/hospitals', icon: Hospital },
        { name: 'Insights', path: '/navigation-insights', icon: Compass }
    ];

    const tabs = isAdmin ? adminTabs : ambulanceTabs;

    return (
        <>
            {/* Mobile Hamburger Button */}
            <div className="md:hidden fixed z-[9999] bottom-6 right-6">
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="p-4 bg-bg-elevated border border-border-base text-text-primary rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 focus:outline-none flex items-center justify-center"
                    aria-label="Toggle Navigation"
                >
                    {isMobileMenuOpen ? (
                        <X size={24} weight="bold" />
                    ) : (
                        <List size={24} weight="bold" />
                    )}
                </button>
            </div>

            {/* Backdrop for mobile */}
            <div
                className={`md:hidden fixed inset-0 bg-black/60 z-[9990] backdrop-blur-sm transition-opacity duration-300 ${
                    isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 h-screen bg-bg-secondary border-r border-border-base shadow-[0_4px_40px_rgba(0,0,0,0.03)] z-[9995] flex flex-col transition-all duration-300 ease-out ${
                    isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
                } ${isCollapsed ? 'md:w-20' : 'md:w-64'} w-64`}
            >
                {/* Sidebar Desktop Toggle Button */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="hidden md:flex absolute top-6 -right-4 w-8 h-8 bg-bg-elevated border border-border-base rounded-full shadow-md items-center justify-center z-[10000] text-text-muted hover:text-text-primary hover:border-border-base transition-transform duration-300 hover:scale-110"
                    aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                >
                    <CaretLeft 
                        size={16} 
                        weight="bold" 
                        className={`transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} 
                    />
                </button>

                {/* Logo Area */}
                <div className={`h-24 flex flex-col items-center justify-center border-b border-border-base/50 shrink-0 transition-opacity duration-300 ${isCollapsed ? 'px-2' : 'px-6'}`}>
                    <img
                        src={theme === 'dark' ? '/assets/nova-logo-dark.png' : '/assets/nova-logo-light.png'}
                        alt="NOVA"
                        className={`transition-all duration-300 object-contain ${isCollapsed ? 'h-8 opacity-80' : 'h-14'}`}
                    />
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-2 relative">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <NavLink
                                key={tab.name}
                                to={tab.path}
                                className={({ isActive }) =>
                                    `group flex items-center py-3 rounded-xl font-semibold text-[15px] tracking-wide transition-all duration-200 relative overflow-hidden ${
                                        isActive
                                            ? 'bg-bg-elevated text-text-primary shadow-sm border border-border-base/50'
                                            : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated/40 border border-transparent'
                                    } ${isCollapsed ? 'justify-center px-0' : 'px-4'}`
                                }
                                title={isCollapsed ? tab.name : undefined}
                            >
                                {({ isActive }) => (
                                    <>
                                        {/* Active State Indicator */}
                                        <div 
                                            className={`absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-3/5 bg-accent-red rounded-r-full shadow-[0_0_12px_rgba(255,59,59,0.4)] transition-transform duration-300 ease-out ${
                                                isActive ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0'
                                            }`} 
                                        />
                                        
                                        <div className={`flex items-center w-full z-10 relative ${isCollapsed ? 'justify-center' : 'justify-start pl-2'}`}>
                                            <div 
                                                className={`flex-shrink-0 w-6 flex justify-center transition-all duration-300 ${
                                                    isActive 
                                                        ? "text-accent-red drop-shadow-[0_0_8px_rgba(255,59,59,0.3)] scale-110" 
                                                        : "text-text-secondary group-hover:text-text-primary group-hover:scale-110"
                                                }`}
                                            >
                                                <Icon size={isCollapsed ? 24 : 22} weight={isActive ? "fill" : "duotone"} />
                                            </div>
                                            
                                            {!isCollapsed && (
                                                <span className={`ml-4 whitespace-nowrap transition-all duration-300 ${
                                                    isActive ? 'opacity-100 font-bold' : 'opacity-80 group-hover:opacity-100 font-medium'
                                                }`}>
                                                    {tab.name}
                                                </span>
                                            )}
                                        </div>
                                        
                                        {/* Hover background splash effect */}
                                        {!isActive && (
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-bg-elevated/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                                        )}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
};

export default Sidebar;

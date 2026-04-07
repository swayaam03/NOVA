import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PeopleLayout = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 font-sans flex flex-col">
            {/* Mobile-friendly top navbar */}
            <nav className="bg-white border-b border-gray-100 shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-red-500 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-sm">
                        N
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-black text-gray-900 tracking-tight">NOVA</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest -mt-0.5">Emergency</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Link
                        to="/people"
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            location.pathname === '/people'
                                ? 'bg-red-500 text-white shadow-sm'
                                : 'text-gray-500 hover:bg-gray-100'
                        }`}
                    >
                        🚑 Request
                    </Link>
                    <Link
                        to="/people/history"
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            location.pathname === '/people/history'
                                ? 'bg-red-500 text-white shadow-sm'
                                : 'text-gray-500 hover:bg-gray-100'
                        }`}
                    >
                        📜 History
                    </Link>
                    <Link
                        to="/people/profile"
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            location.pathname === '/people/profile'
                                ? 'bg-red-500 text-white shadow-sm'
                                : 'text-gray-500 hover:bg-gray-100'
                        }`}
                    >
                        👤 Profile
                    </Link>
                    <button
                        onClick={logout}
                        className="ml-2 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            {/* Page content */}
            <div className="flex-1 px-4 py-6 max-w-lg mx-auto w-full">
                <Outlet />
            </div>
        </div>
    );
};

export default PeopleLayout;

import React from 'react';
import { useAuth } from '../context/AuthContext';

const PeopleProfile = () => {
    const { user, role, logout } = useAuth();

    return (
        <div className="flex flex-col gap-5 animate-[fadeIn_0.3s_ease-out]">
            <div className="text-center">
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">Your Profile</h1>
                <p className="text-sm text-gray-500 font-medium mt-1">Account information</p>
            </div>

            {/* Avatar */}
            <div className="flex justify-center">
                <div className="w-24 h-24 bg-gradient-to-br from-red-400 to-orange-400 rounded-3xl flex items-center justify-center text-white text-4xl font-black shadow-lg shadow-red-500/20">
                    {user?.email?.charAt(0)?.toUpperCase() || '?'}
                </div>
            </div>

            {/* Profile Card */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="divide-y divide-gray-50">
                    <div className="px-6 py-4 flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email</span>
                        <span className="text-sm font-bold text-gray-900">{user?.email || '—'}</span>
                    </div>
                    <div className="px-6 py-4 flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Role</span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-black border border-red-200">
                            👤 {role}
                        </span>
                    </div>
                    <div className="px-6 py-4 flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">User ID</span>
                        <span className="text-xs font-mono text-gray-500">{user?.id || '—'}</span>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <button
                onClick={logout}
                className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl shadow-sm hover:bg-gray-800 active:scale-[0.98] transition-all text-sm"
            >
                Sign Out
            </button>

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            `}} />
        </div>
    );
};

export default PeopleProfile;

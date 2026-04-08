import React from 'react';
import { useAuth } from '../context/AuthContext';
import { peoplePageIcons } from '../config/peoplePortalPage';

const PeopleProfile = () => {
    const { user, role, logout } = useAuth();
    const { profileEmail: EmailIcon, profileRole: RoleIcon, logout: LogoutIcon } = peoplePageIcons;

    return (
        <div className="flex flex-col gap-6 motion-safe:animate-[peopleProfileFade_0.3s_ease-out]">
            <header className="text-center">
                <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Your profile</h1>
                <p className="mt-1 text-sm font-medium text-text-secondary">Account details for the People portal</p>
            </header>

            <div className="flex justify-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-rose-500 to-orange-400 text-3xl font-bold text-white shadow-lg shadow-rose-500/25 ring-1 ring-white/20">
                    {user?.email?.charAt(0)?.toUpperCase() || '?'}
                </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-border-base bg-bg-secondary shadow-sm ring-1 ring-slate-900/4">
                <div className="divide-y divide-slate-100">
                    <div className="flex items-center justify-between gap-4 px-6 py-4">
                        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
                            <EmailIcon className="h-4 w-4 text-text-muted" aria-hidden />
                            Email
                        </span>
                        <span className="text-right text-sm font-semibold text-text-primary">{user?.email || '—'}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-6 py-4">
                        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
                            <RoleIcon className="h-4 w-4 text-text-muted" aria-hidden />
                            Role
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800">
                            <RoleIcon className="h-3.5 w-3.5 text-accent-red" weight="fill" aria-hidden />
                            {role}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-6 py-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">User ID</span>
                        <span className="font-mono text-xs text-text-secondary">{user?.id || '—'}</span>
                    </div>
                </div>
            </div>

            <button
                type="button"
                onClick={logout}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 motion-safe:active:scale-[0.98]"
            >
                <LogoutIcon className="h-5 w-5" aria-hidden />
                Sign out
            </button>

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @keyframes peopleProfileFade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
                @media (prefers-reduced-motion: reduce) {
                  @keyframes peopleProfileFade { from { opacity: 0; } to { opacity: 1; } }
                }
            `,
                }}
            />
        </div>
    );
};

export default PeopleProfile;

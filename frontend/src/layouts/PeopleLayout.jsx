import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { peopleNavSpec, peoplePageIcons, peopleLightLogo } from '../config/peoplePortalPage';

const PeopleLayout = () => {
    const { logout } = useAuth();
    const location = useLocation();
    const { logout: LogoutIcon } = peoplePageIcons;

    const isNavActive = (to) => location.pathname === to;

    return (
        <div className="flex min-h-dvh flex-col bg-[#f4f6f8] font-sans text-slate-900 antialiased">
            <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/90 pt-[env(safe-area-inset-top)] shadow-[0_1px_0_rgba(15,23,42,0.06)] backdrop-blur-md">
                <div className="mx-auto flex h-[52px] max-w-lg items-center justify-between gap-3 px-4 sm:h-14">
                    <Link
                        to="/people"
                        aria-label="NOVA Emergency, go to request"
                        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                    >
                        <img
                            src={peopleLightLogo}
                            alt=""
                            className="h-8 w-auto max-h-9 shrink-0 object-contain object-left sm:h-9"
                            width={220}
                            height={76}
                            decoding="async"
                        />
                        <div className="min-w-0 flex-col leading-tight">
                            <span className="truncate text-sm font-semibold tracking-tight text-slate-900">NOVA</span>
                            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400"></span>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={logout}
                        aria-label="Log out"
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 md:hidden"
                    >
                        <LogoutIcon className="h-5 w-5" weight="bold" aria-hidden />
                    </button>

                    <nav
                        className="hidden items-center gap-1 md:flex"
                        aria-label="Primary"
                    >
                        {peopleNavSpec.map(({ to, label, Icon }) => {
                            const active = isNavActive(to);
                            return (
                                <Link
                                    key={to}
                                    to={to}
                                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 ${
                                        active
                                            ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/20'
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    <Icon className="h-4 w-4 shrink-0" weight={active ? 'fill' : 'duotone'} aria-hidden />
                                    {label}
                                </Link>
                            );
                        })}
                        <button
                            type="button"
                            onClick={logout}
                            className="ml-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                        >
                            <LogoutIcon className="h-4 w-4" aria-hidden />
                            Logout
                        </button>
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-lg flex-1 px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-4 md:px-5 md:pb-8 md:pt-6">
                <Outlet />
            </main>

            <nav
                className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200/90 bg-white/95 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 shadow-[0_-4px_24px_rgba(15,23,42,0.06)] backdrop-blur-md md:hidden"
                aria-label="Primary navigation"
            >
                <div className="mx-auto flex max-w-lg items-stretch justify-around px-1">
                    {peopleNavSpec.map(({ to, label, Icon }) => {
                        const active = isNavActive(to);
                        return (
                            <Link
                                key={to}
                                to={to}
                                className={`flex min-h-[52px] min-w-0 flex-1 max-w-[7.5rem] flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-[0.98] motion-safe:active:scale-[0.98] ${
                                    active ? 'text-rose-600' : 'text-slate-500'
                                }`}
                            >
                                <span
                                    className={`flex h-10 w-14 items-center justify-center rounded-2xl transition-colors ${
                                        active ? 'bg-rose-50 ring-1 ring-rose-100' : 'bg-transparent'
                                    }`}
                                >
                                    <Icon className="h-6 w-6 shrink-0" weight={active ? 'fill' : 'duotone'} aria-hidden />
                                </span>
                                <span className="text-[11px] font-semibold leading-tight tracking-tight">{label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
};

export default PeopleLayout;

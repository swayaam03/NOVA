import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { peopleNavSpec, peoplePageIcons } from '../config/peoplePortalPage';
import { Sun, Moon } from '@phosphor-icons/react';

const PeopleLayout = () => {
    const { logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const { logout: LogoutIcon } = peoplePageIcons;

    const isNavActive = (to) => location.pathname === to;

    return (
        <div className="flex min-h-dvh flex-col bg-bg-primary font-sans text-text-primary antialiased transition-colors duration-300">
            <header className="sticky top-0 z-40 border-b border-border-base bg-bg-glass pt-[env(safe-area-inset-top)] shadow-modern backdrop-blur-md">
                <div className="mx-auto flex h-[52px] max-w-lg items-center justify-between gap-3 px-4 sm:h-14">
                    <Link
                        to="/people"
                        aria-label="NOVA Emergency, go to request"
                        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                    >
                        <img
                            src={theme === 'dark' ? '/assets/nova-logo-dark.png' : '/assets/nova-logo-light.png'}
                            alt=""
                            className="h-8 w-auto max-h-9 shrink-0 object-contain object-left sm:h-9"
                            width={220}
                            height={76}
                            decoding="async"
                        />
                        <div className="min-w-0 flex-col leading-tight">
                            <span className="truncate text-sm font-semibold tracking-tight text-text-primary">NOVA</span>
                            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted"></span>
                        </div>
                    </Link>

                    <div className="flex items-center gap-1 md:hidden">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-text-secondary transition hover:bg-bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                        >
                            {theme === 'dark' ? <Sun className="h-6 w-6" weight="duotone" /> : <Moon className="h-6 w-6" weight="duotone" />}
                        </button>
                        <button
                            type="button"
                            onClick={logout}
                            aria-label="Log out"
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-text-secondary transition hover:bg-bg-elevated hover:text-accent-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2"
                        >
                            <LogoutIcon className="h-5 w-5" weight="bold" aria-hidden />
                        </button>
                    </div>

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
                                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 ${
                                        active
                                            ? 'bg-accent-red text-white shadow-sm shadow-[var(--shadow-glow-red)]'
                                            : 'text-text-secondary hover:bg-bg-elevated'
                                    }`}
                                >
                                    <Icon className="h-4 w-4 shrink-0" weight={active ? 'fill' : 'duotone'} aria-hidden />
                                    {label}
                                </Link>
                            );
                        })}
                        <div className="ml-1 flex items-center gap-1 border-l border-border-base pl-2">
                            <button
                                type="button"
                                onClick={toggleTheme}
                                className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-xl text-text-secondary transition hover:bg-bg-elevated hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                            >
                                {theme === 'dark' ? <Sun className="h-5 w-5" weight="duotone" /> : <Moon className="h-5 w-5" weight="duotone" />}
                            </button>
                            <button
                                type="button"
                                onClick={logout}
                                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-text-secondary transition hover:bg-bg-elevated hover:text-accent-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2"
                            >
                                <LogoutIcon className="h-4 w-4" aria-hidden />
                                Logout
                            </button>
                        </div>
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-lg flex-1 px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-4 md:px-5 md:pb-8 md:pt-6">
                <Outlet />
            </main>

            <nav
                className="fixed bottom-0 left-0 right-0 z-50 border-t border-border-base bg-bg-glass pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 shadow-[0_-4px_24px_rgba(0,0,0,0.1)] backdrop-blur-md md:hidden transition-colors"
                aria-label="Primary navigation"
            >
                <div className="mx-auto flex max-w-lg items-stretch justify-around px-1">
                    {peopleNavSpec.map(({ to, label, Icon }) => {
                        const active = isNavActive(to);
                        return (
                            <Link
                                key={to}
                                to={to}
                                className={`flex min-h-[52px] min-w-0 flex-1 max-w-[7.5rem] flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary active:scale-[0.98] motion-safe:active:scale-[0.98] ${
                                    active ? 'text-accent-red' : 'text-text-secondary hover:text-text-primary'
                                }`}
                            >
                                <span
                                    className={`flex h-10 w-14 items-center justify-center rounded-2xl transition-all ${
                                        active ? 'bg-accent-red/10 ring-1 ring-accent-red' : 'bg-transparent'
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

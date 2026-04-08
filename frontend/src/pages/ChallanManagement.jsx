import React, { useState, useEffect, useCallback } from 'react';
import TopBar from '../components/TopBar';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../services/api';
import axios from 'axios';
import {
    Receipt,
    MagnifyingGlass,
    ArrowsClockwise,
    ShieldWarning,
    CheckCircle,
    CurrencyInr,
    Car,
    Timer,
    Warning,
    X,
    CircleNotch,
    CalendarBlank,
    MapPin,
    IdentificationCard,
    Eye,
    TrafficSignal,
    Funnel,
    CaretLeft,
    CaretRight
} from '@phosphor-icons/react';

const ChallanManagement = () => {
    const { token } = useAuth();
    const [challans, setChallans] = useState([]);
    const [stats, setStats] = useState({ total: 0, unpaid: 0, paid: 0, totalCollected: 0, totalPending: 0, todayCount: 0 });
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedChallan, setSelectedChallan] = useState(null);
    const [payingId, setPayingId] = useState(null);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    // Reset pagination when search or filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, statusFilter]);

    const fetchChallans = useCallback(async () => {
        try {
            const params = {};
            if (statusFilter !== 'all') params.status = statusFilter.toUpperCase();
            if (searchQuery.trim()) params.search = searchQuery.trim();

            const [challansRes, statsRes] = await Promise.all([
                axios.get(apiUrl('/api/challans'), {
                    params,
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                axios.get(apiUrl('/api/challans/stats'), {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            setChallans(challansRes.data.data || []);
            setStats(statsRes.data.data || {});
        } catch (error) {
            console.error('Error fetching challans:', error);
        } finally {
            setLoading(false);
        }
    }, [token, statusFilter, searchQuery]);

    useEffect(() => {
        fetchChallans();
    }, [fetchChallans]);

    const handleMarkAsPaid = async (id) => {
        setPayingId(id);
        try {
            await axios.patch(apiUrl(`/api/challans/${id}/pay`), {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            // Refresh data
            await fetchChallans();
            // Update modal if open
            if (selectedChallan && selectedChallan._id === id) {
                setSelectedChallan(prev => ({ ...prev, status: 'PAID' }));
            }
        } catch (error) {
            console.error('Error marking challan as paid:', error);
        } finally {
            setPayingId(null);
        }
    };

    const fetchChallanDetail = async (id) => {
        try {
            const res = await axios.get(apiUrl(`/api/challans/${id}`), {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setSelectedChallan(res.data.data);
        } catch (error) {
            console.error('Error fetching challan detail:', error);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return (
            d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
            ', ' +
            d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        );
    };

    const formatCurrency = (amount) => {
        if (!amount && amount !== 0) return '—';
        return `₹${amount.toLocaleString('en-IN')}`;
    };

    const statusFilters = [
        { key: 'all', label: 'All' },
        { key: 'unpaid', label: 'Unpaid' },
        { key: 'paid', label: 'Paid' },
    ];

    const summaryCards = [
        {
            label: 'Total Challans',
            value: stats.total,
            iconKey: Receipt,
            tileClass: 'bg-slate-100 text-slate-600',
            valueClass: 'text-text-primary'
        },
        {
            label: 'Unpaid',
            value: stats.unpaid,
            iconKey: Warning,
            tileClass: 'bg-red-100 text-red-600',
            valueClass: 'text-red-600'
        },
        {
            label: 'Collected',
            value: formatCurrency(stats.totalCollected),
            iconKey: CurrencyInr,
            tileClass: 'bg-emerald-100 text-emerald-600',
            valueClass: 'text-emerald-600'
        },
        {
            label: 'Today',
            value: stats.todayCount,
            iconKey: CalendarBlank,
            tileClass: 'bg-amber-100 text-amber-600',
            valueClass: 'text-amber-600'
        },
    ];

    if (loading) {
        return (
            <>
                <TopBar />
                <div className="flex min-h-[500px] flex-1 items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <CircleNotch
                            className="h-14 w-14 shrink-0 text-red-500 motion-safe:animate-spin"
                            weight="duotone"
                        />
                        <span className="text-sm font-bold uppercase tracking-widest text-text-muted">
                            Loading Challans...
                        </span>
                    </div>
                </div>
            </>
        );
    }

    const totalPages = Math.ceil(challans.length / ITEMS_PER_PAGE);
    const paginatedChallans = challans.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    return (
        <>
            <div className="relative z-[9999]">
                <TopBar />
            </div>

            <main className="flex w-full flex-1 flex-col gap-6" id="challan-management-main">
                {/* ─── Header ─── */}
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="flex items-center gap-3 text-2xl font-black tracking-tight text-text-primary">
                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
                                <Receipt className="h-6 w-6" weight="duotone" aria-hidden />
                            </span>
                            <span className="flex items-center gap-2">
                                Challan Records
                                <span className="relative flex h-2.5 w-2.5" aria-hidden>
                                    <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 motion-safe:animate-ping motion-reduce:animate-none" />
                                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                                </span>
                            </span>
                        </h1>
                        <p className="mt-1 text-sm font-medium text-text-secondary">
                            Manage traffic violation challans, track payments, and enforcement records.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => { setLoading(true); fetchChallans(); }}
                        className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-slate-800 active:scale-[0.97]"
                    >
                        <ArrowsClockwise className="h-4 w-4" weight="duotone" aria-hidden />
                        Refresh
                    </button>
                </div>

                {/* ─── Summary Cards ─── */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {summaryCards.map((card) => {
                        const Icon = card.iconKey;
                        return (
                            <div
                                key={card.label}
                                className="flex flex-col gap-1.5 rounded-2xl border border-border-base bg-bg-secondary p-5 shadow-sm transition-shadow hover:shadow-md"
                            >
                                <div className="flex items-center gap-2">
                                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tileClass}`}>
                                        <Icon className="h-5 w-5" weight="duotone" aria-hidden />
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                                        {card.label}
                                    </span>
                                </div>
                                <span className={`ml-11 text-3xl font-black tabular-nums ${card.valueClass}`}>
                                    {card.value}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* ─── Table ─── */}
                <div className="overflow-hidden rounded-2xl border border-border-base bg-bg-secondary shadow-sm">
                    {/* Filter Bar */}
                    <div className="flex flex-col items-start justify-between gap-4 border-b border-border-base p-5 sm:flex-row sm:items-center">
                        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
                            {statusFilters.map((f) => {
                                const count = f.key === 'all' ? stats.total : f.key === 'unpaid' ? stats.unpaid : stats.paid;
                                const active = statusFilter === f.key;
                                return (
                                    <button
                                        key={f.key}
                                        type="button"
                                        onClick={() => setStatusFilter(f.key)}
                                        aria-pressed={active}
                                        className={`rounded-full px-4 py-2 text-sm font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 ${
                                            active
                                                ? 'bg-slate-900 text-white shadow-sm'
                                                : 'border border-border-base bg-bg-elevated text-text-secondary hover:bg-bg-elevated'
                                        }`}
                                    >
                                        {f.label}
                                        <span className={`ml-1.5 text-xs tabular-nums ${active ? 'text-slate-300' : 'text-text-muted'}`}>
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative w-full sm:w-80">
                            <label htmlFor="challan-search" className="sr-only">Search by vehicle number</label>
                            <MagnifyingGlass
                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                                weight="duotone"
                                aria-hidden
                            />
                            <input
                                id="challan-search"
                                type="search"
                                autoComplete="off"
                                placeholder="Search by vehicle number..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl border border-border-base bg-bg-secondary py-2.5 pl-10 pr-10 text-sm font-medium text-text-primary outline-none transition-all placeholder:text-text-muted focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-text-muted transition-colors hover:text-text-secondary"
                                    aria-label="Clear search"
                                >
                                    <X className="h-4 w-4" weight="bold" aria-hidden />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm" id="challan-table">
                            <thead className="border-b border-border-base bg-bg-elevated/90 text-xs font-bold uppercase tracking-wider text-text-secondary">
                                <tr>
                                    <th scope="col" className="px-6 py-4">Vehicle</th>
                                    <th scope="col" className="px-6 py-4">Violation</th>
                                    <th scope="col" className="px-6 py-4">Fine</th>
                                    <th scope="col" className="px-6 py-4">Date</th>
                                    <th scope="col" className="px-6 py-4">Status</th>
                                    <th scope="col" className="px-6 py-4">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedChallans.map((challan) => (
                                    <tr
                                        key={challan._id}
                                        tabIndex={0}
                                        className="group cursor-pointer border-b border-border-base transition-colors hover:bg-bg-elevated/90 focus:outline-none focus-visible:bg-bg-elevated focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                                        onClick={() => fetchChallanDetail(challan._id)}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                                                    challan.status === 'UNPAID'
                                                        ? 'bg-red-500/20 text-red-500'
                                                        : 'bg-emerald-500/20 text-emerald-500'
                                                }`}>
                                                    <Car className="h-4 w-4" weight="duotone" aria-hidden />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-black text-text-primary transition-colors group-hover:text-red-600">
                                                        {challan.vehicleNumber}
                                                    </span>
                                                    <span className="text-[11px] font-semibold text-text-muted">
                                                        {challan.vehicleType} · #{challan.challanId}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary">
                                                <ShieldWarning className="h-3.5 w-3.5 text-red-500" weight="fill" />
                                                {challan.violationType}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="text-sm font-black text-text-primary tabular-nums">
                                                ₹{challan.fine?.toLocaleString('en-IN')}
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-text-secondary">
                                            {formatDate(challan.createdAt)}
                                        </td>

                                        <td className="px-6 py-4">
                                            {challan.status === 'UNPAID' ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-black text-red-500">
                                                    <Warning className="h-3.5 w-3.5" weight="fill" aria-hidden />
                                                    Unpaid
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-black text-emerald-500">
                                                    <CheckCircle className="h-3.5 w-3.5" weight="fill" aria-hidden />
                                                    Paid
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            {challan.status === 'UNPAID' ? (
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); handleMarkAsPaid(challan._id); }}
                                                    disabled={payingId === challan._id}
                                                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {payingId === challan._id ? (
                                                        <CircleNotch className="h-3.5 w-3.5 animate-spin" weight="bold" />
                                                    ) : (
                                                        <CheckCircle className="h-3.5 w-3.5" weight="bold" />
                                                    )}
                                                    Mark Paid
                                                </button>
                                            ) : (
                                                <span className="text-xs font-medium text-text-muted">—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}

                                {challans.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-bg-elevated ring-1 ring-border-base">
                                                    <Receipt className="h-8 w-8 text-text-muted opacity-40" weight="duotone" aria-hidden />
                                                </div>
                                                <div className="text-sm font-bold text-text-muted">
                                                    {searchQuery
                                                        ? `No challans matching "${searchQuery}"`
                                                        : statusFilter !== 'all'
                                                            ? `No ${statusFilter} challans found`
                                                            : 'No challans recorded yet'}
                                                </div>
                                                <p className="max-w-sm text-xs font-medium text-text-muted">
                                                    Challans are auto-generated when violations are detected via the AI Traffic Violation Detection page.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer */}
                    {challans.length > 0 && (
                        <div className="flex flex-col gap-4 border-t border-border-base bg-bg-elevated/60 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-4">
                                <span className="text-xs font-bold text-text-muted">
                                    Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} – {Math.min(currentPage * ITEMS_PER_PAGE, challans.length)} of {challans.length} challans
                                </span>
                                <span className="hidden h-4 w-px bg-border-base sm:block" aria-hidden />
                                <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                                    Pending fines: <span className="font-black text-red-500">{formatCurrency(stats.totalPending)}</span>
                                    </span>
                                </div>

                                {/* Pagination Controls */}
                                {totalPages > 1 && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                            disabled={currentPage === 1}
                                            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-border-base bg-bg-secondary text-text-primary transition-all hover:bg-bg-elevated disabled:opacity-50 disabled:hover:bg-bg-secondary"
                                            aria-label="Previous page"
                                        >
                                            <CaretLeft className="h-3.5 w-3.5" weight="bold" />
                                        </button>
                                        
                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                                                if (
                                                    totalPages <= 5 ||
                                                    page === 1 ||
                                                    page === totalPages ||
                                                    (page >= currentPage - 1 && page <= currentPage + 1)
                                                ) {
                                                    return (
                                                        <button
                                                            key={page}
                                                            onClick={() => setCurrentPage(page)}
                                                            className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition-all ${
                                                                currentPage === page
                                                                    ? 'bg-slate-900 text-white shadow-md'
                                                                    : 'border border-transparent bg-transparent text-text-secondary hover:bg-bg-elevated'
                                                            }`}
                                                        >
                                                            {page}
                                                        </button>
                                                    );
                                                } else if (
                                                    page === currentPage - 2 ||
                                                    page === currentPage + 2
                                                ) {
                                                    return <span key={page} className="text-text-muted px-1 text-xs">...</span>;
                                                }
                                                return null;
                                            })}
                                        </div>

                                        <button
                                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                            disabled={currentPage === totalPages}
                                            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-border-base bg-bg-secondary text-text-primary transition-all hover:bg-bg-elevated disabled:opacity-50 disabled:hover:bg-bg-secondary"
                                            aria-label="Next page"
                                        >
                                            <CaretRight className="h-3.5 w-3.5" weight="bold" />
                                        </button>
                                    </div>
                                )}
                            </div>
                    )}
                </div>
            </main>

            {/* ─── Challan Detail Modal ─── */}
            {selectedChallan && (
                <div
                    className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedChallan(null)}
                >
                    <div
                        className="relative w-full max-w-lg rounded-3xl border border-border-base bg-bg-secondary p-8 shadow-2xl animate-[modalPop_0.25s_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedChallan(null)}
                            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-bg-elevated text-text-secondary transition-all hover:text-text-primary"
                            aria-label="Close"
                        >
                            <X className="h-4 w-4" weight="bold" />
                        </button>

                        <div className="mb-5">
                            <div className="flex items-center gap-3 mb-2">
                                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${
                                    selectedChallan.status === 'UNPAID'
                                        ? 'bg-red-500 text-white ring-red-600'
                                        : 'bg-emerald-500 text-white ring-emerald-600'
                                }`}>
                                    <Receipt className="h-6 w-6" weight="duotone" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-black text-text-primary">Challan Details</h2>
                                    <span className="text-xs font-bold text-text-muted">#{selectedChallan.challanId}</span>
                                </div>
                            </div>
                            <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black ${
                                selectedChallan.status === 'UNPAID'
                                    ? 'border border-red-500/30 bg-red-500/10 text-red-500'
                                    : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                            }`}>
                                {selectedChallan.status === 'UNPAID' ? (
                                    <Warning className="h-3.5 w-3.5" weight="fill" />
                                ) : (
                                    <CheckCircle className="h-3.5 w-3.5" weight="fill" />
                                )}
                                {selectedChallan.status}
                            </span>
                        </div>

                        {/* Snapshot */}
                        {selectedChallan.snapshot && (
                            <div className="mb-5 overflow-hidden rounded-xl border border-border-base bg-black">
                                <img
                                    src={`data:image/jpeg;base64,${selectedChallan.snapshot}`}
                                    alt="Violation frame"
                                    className="w-full max-h-52 object-contain"
                                />
                            </div>
                        )}

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-3 mb-5">
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Vehicle Number</div>
                                <div className="text-sm font-black text-text-primary">{selectedChallan.vehicleNumber}</div>
                            </div>
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Vehicle Type</div>
                                <div className="flex items-center gap-1.5 text-sm font-black text-text-primary">
                                    <Car className="h-4 w-4 text-text-muted" weight="duotone" />
                                    {selectedChallan.vehicleType}
                                </div>
                            </div>
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Violation</div>
                                <div className="flex items-center gap-1.5 text-sm font-black text-red-500">
                                    <ShieldWarning className="h-4 w-4" weight="fill" />
                                    {selectedChallan.violationType}
                                </div>
                            </div>
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Location</div>
                                <div className="flex items-center gap-1.5 text-sm font-bold text-text-primary">
                                    <MapPin className="h-4 w-4 text-text-muted" weight="duotone" />
                                    {selectedChallan.location}
                                </div>
                            </div>
                        </div>

                        {/* Fine Banner */}
                        <div className={`rounded-xl p-4 flex items-center justify-between ${
                            selectedChallan.status === 'UNPAID'
                                ? 'border border-red-200 bg-red-50'
                                : 'border border-emerald-200 bg-emerald-50'
                        }`}>
                            <div>
                                <span className={`text-[10px] font-bold uppercase tracking-wider block ${
                                    selectedChallan.status === 'UNPAID' ? 'text-red-400' : 'text-emerald-400'
                                }`}>
                                    Fine Amount
                                </span>
                                <span className="text-xs font-medium text-text-muted mt-0.5 block">
                                    {formatDate(selectedChallan.createdAt)}
                                </span>
                            </div>
                            <span className={`text-3xl font-black ${
                                selectedChallan.status === 'UNPAID' ? 'text-red-600' : 'text-emerald-600'
                            }`}>
                                ₹{selectedChallan.fine?.toLocaleString('en-IN')}
                            </span>
                        </div>

                        {/* Mark as Paid */}
                        {selectedChallan.status === 'UNPAID' && (
                            <button
                                type="button"
                                onClick={() => handleMarkAsPaid(selectedChallan._id)}
                                disabled={payingId === selectedChallan._id}
                                className="mt-5 w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {payingId === selectedChallan._id ? (
                                    <CircleNotch className="h-5 w-5 animate-spin" weight="bold" />
                                ) : (
                                    <CheckCircle className="h-5 w-5" weight="bold" />
                                )}
                                Mark as Paid
                            </button>
                        )}

                        <div className="mt-4 text-center text-xs font-medium text-text-muted">
                            {selectedChallan.videoTimestamp && `Video Timestamp: ${selectedChallan.videoTimestamp} • `}
                            {selectedChallan.confidence && `AI Confidence: ${(selectedChallan.confidence * 100).toFixed(0)}%`}
                        </div>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes modalPop {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                @media (prefers-reduced-motion: reduce) {
                    @keyframes modalPop { from, to { opacity: 1; transform: none; } }
                }
            `}} />
        </>
    );
};

export default ChallanManagement;

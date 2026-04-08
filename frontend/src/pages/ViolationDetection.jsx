import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import { apiUrl } from '../services/api';
import axios from 'axios';
import {
    ShieldWarning,
    VideoCamera,
    Lightning,
    Car,
    Timer,
    IdentificationCard,
    MapPin,
    CurrencyInr,
    CheckCircle,
    CircleNotch,
    Warning,
    Eye,
    TrafficSignal,
    Scan,
    Receipt,
    X,
    Upload,
    Play,
    CaretLeft,
    CaretRight
} from '@phosphor-icons/react';

// ─── Pipeline Step Definitions ───────────────────────────────────
const PIPELINE_STEPS = [
    { id: 1, label: 'Extracting Frames', description: 'Reading video and extracting key frames...' },
    { id: 2, label: 'Detecting Vehicles', description: 'Identifying vehicles using AI vision...' },
    { id: 3, label: 'Reading Traffic Signals', description: 'Analyzing traffic light states...' },
    { id: 4, label: 'Identifying Violations', description: 'Checking for red light violations...' },
    { id: 5, label: 'Extracting Number Plates', description: 'Reading license plates with OCR...' },
];

const FINE_AMOUNTS = {
    'Red Light Violation': 1000,
    'Signal Jumping': 500,
    'Wrong Side Driving': 1500,
    'Traffic Violation': 500,
};

const ITEMS_PER_PAGE = 4;

const ViolationDetection = () => {
    const { token, role } = useAuth();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [violations, setViolations] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [analysisComplete, setAnalysisComplete] = useState(false);
    const [error, setError] = useState(null);
    const [challansSaved, setChallansSaved] = useState(false);
    const [selectedViolation, setSelectedViolation] = useState(null);
    const [analysisStats, setAnalysisStats] = useState(null);

    // Ensure role access
    if (role !== 'Admin' && role !== 'Traffic Police') {
        navigate('/dashboard');
        return null;
    }

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (!selectedFile.name.match(/\.(mp4|mov|avi|mkv)$/i)) {
                setError("Please select a valid video file (.mp4, .mov, .avi, .mkv)");
                return;
            }
            setFile(selectedFile);
            setPreviewUrl(URL.createObjectURL(selectedFile));
            setError(null);
            setViolations([]);
            setCurrentPage(1);
            setAnalysisComplete(false);
            setChallansSaved(false);
            setAnalysisStats(null);
        }
    };

    const handleAnalyze = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);
        setViolations([]);
        setCurrentPage(1);
        setAnalysisComplete(false);
        setChallansSaved(false);
        setCurrentStep(1);

        // Animate through pipeline steps
        const stepTimers = [];
        for (let i = 2; i <= 5; i++) {
            stepTimers.push(
                new Promise(resolve => setTimeout(() => {
                    setCurrentStep(i);
                    resolve();
                }, (i - 1) * 2000))
            );
        }

        const formData = new FormData();
        formData.append('video', file);

        try {
            // Fire the API call in parallel with step animation
            const [response] = await Promise.all([
                axios.post(apiUrl('/api/ml/analyze-violations'), formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${token}`
                    },
                    timeout: 120000 // 2 min timeout for large videos
                }),
                ...stepTimers
            ]);

            const data = response.data.data;
            setViolations(data.violations || []);
            setAnalysisStats({
                framesAnalyzed: data.framesAnalyzed,
                totalFrames: data.totalFramesExtracted,
                duration: data.videoDuration,
                fps: data.videoFps
            });
            setAnalysisComplete(true);

            // Auto-save challans to backend
            if (data.violations && data.violations.length > 0) {
                try {
                    const challanPayload = {
                        violations: data.violations.map(v => ({
                            vehicleNumber: v.vehicleNumber || 'NOT DETECTED',
                            vehicleType: v.vehicleType || 'Unknown',
                            violationType: v.violationType || 'Traffic Violation',
                            fine: FINE_AMOUNTS[v.violationType] || 500,
                            location: 'Junction A — Main Signal',
                            snapshot: v.snapshot || null,
                            videoTimestamp: v.timestamp || null,
                            confidence: v.confidence || null
                        }))
                    };
                    const challanUrl = apiUrl('/api/challans/bulk');
                    console.log('[Challan] Saving to:', challanUrl, 'Violations:', challanPayload.violations.length);
                    const challanRes = await axios.post(challanUrl, challanPayload, {
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        maxContentLength: Infinity,
                        maxBodyLength: Infinity,
                        timeout: 60000
                    });
                    console.log('[Challan] Save response:', challanRes.status, challanRes.data);
                    setChallansSaved(true);
                } catch (challanErr) {
                    console.error("[Challan] Failed to save:", challanErr?.response?.status, challanErr?.response?.data, challanErr.message);
                }
            }

        } catch (err) {
            console.error("Violation Analysis Error:", err);
            setError(err.response?.data?.message || err.response?.data?.detail || "An error occurred while analyzing the video.");
        } finally {
            setLoading(false);
            setCurrentStep(0);
        }
    };

    const clearSelection = () => {
        setFile(null);
        setPreviewUrl(null);
        setViolations([]);
        setCurrentPage(1);
        setError(null);
        setAnalysisComplete(false);
        setChallansSaved(false);
        setAnalysisStats(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // ─── Group violations by vehicle number plate ───
    const groupedViolations = React.useMemo(() => {
        const groups = {};
        violations.forEach((v) => {
            const key = v.vehicleNumber || `UNKNOWN_${Math.random()}`;
            if (!groups[key]) {
                groups[key] = {
                    vehicleNumber: v.vehicleNumber,
                    vehicleType: v.vehicleType,
                    snapshot: v.snapshot,
                    violations: [],
                    totalFine: 0,
                };
            }
            groups[key].violations.push(v);
            groups[key].totalFine += FINE_AMOUNTS[v.violationType] || 500;
        });
        return Object.values(groups);
    }, [violations]);

    const totalPages = Math.ceil(groupedViolations.length / ITEMS_PER_PAGE);
    const paginatedGroups = groupedViolations.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    return (
        <>
            <div className="relative z-[9999]">
                <TopBar />
            </div>

            <main className="flex w-full flex-1 flex-col gap-6" id="violation-detection-main">

                {/* ─── Header ─── */}
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="flex items-center gap-3 text-2xl font-black tracking-tight text-text-primary">
                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
                                <ShieldWarning className="h-6 w-6" weight="duotone" aria-hidden />
                            </span>
                            <span>AI Traffic Violation Detection</span>
                        </h1>
                        <p className="mt-1 text-sm font-medium text-text-secondary">
                            Upload traffic footage → AI detects violations → Auto-generate challans
                        </p>
                    </div>
                    {role && (
                        <span className="rounded-full bg-bg-elevated/50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-text-secondary ring-1 ring-border-base">
                            {role}
                        </span>
                    )}
                </div>

                {/* ─── Main Grid: Upload + Results ─── */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

                    {/* ─── Left Panel: Video Upload ─── */}
                    <div className="lg:col-span-2 flex flex-col gap-5">
                        
                        {/* Upload Card */}
                        <div className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm">
                            <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-secondary">
                                <VideoCamera className="h-4 w-4" weight="duotone" aria-hidden />
                                Video Input
                            </div>

                            {!file ? (
                                <div
                                    className="group cursor-pointer rounded-2xl border-2 border-dashed border-border-base p-10 flex flex-col items-center justify-center transition-all hover:border-red-300 hover:bg-red-50/30"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-bg-elevated text-text-muted transition-all group-hover:bg-red-100 group-hover:text-red-500">
                                        <Upload className="h-7 w-7" weight="duotone" />
                                    </div>
                                    <p className="mt-3 text-sm font-semibold text-text-secondary">Click to upload traffic video</p>
                                    <p className="mt-1 text-xs text-text-muted">.mp4, .mov, .avi supported</p>
                                </div>
                            ) : (
                                <div className="relative rounded-2xl overflow-hidden border border-border-base bg-black">
                                    <video src={previewUrl} controls className="w-full max-h-56 object-contain" />
                                    <button
                                        onClick={clearSelection}
                                        className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition-all hover:bg-red-600 hover:scale-110"
                                        disabled={loading}
                                    >
                                        <X className="h-4 w-4" weight="bold" />
                                    </button>
                                </div>
                            )}

                            <input
                                type="file"
                                accept=".mp4,.mov,.avi,.mkv"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                            />

                            {error && (
                                <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                                    <Warning className="h-4 w-4 shrink-0" weight="fill" />
                                    {error}
                                </div>
                            )}

                            <button
                                onClick={handleAnalyze}
                                disabled={!file || loading}
                                className={`mt-4 w-full flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold shadow-md transition-all ${
                                    (!file || loading)
                                        ? 'bg-bg-elevated text-text-muted cursor-not-allowed'
                                        : 'bg-slate-900 text-white hover:bg-slate-800 hover:shadow-lg active:scale-[0.98]'
                                }`}
                            >
                                {loading ? (
                                    <>
                                        <CircleNotch className="h-5 w-5 animate-spin" weight="bold" />
                                        Analyzing Video...
                                    </>
                                ) : (
                                    <>
                                        <Lightning className="h-5 w-5" weight="fill" />
                                        Analyze Video
                                    </>
                                )}
                            </button>
                        </div>

                        {/* ─── AI Pipeline Progress ─── */}
                        {loading && (
                            <div className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm animate-[fadeIn_0.3s_ease-out]">
                                <div className="mb-4 text-xs font-bold uppercase tracking-wider text-text-secondary">
                                    AI Processing Pipeline
                                </div>
                                <div className="flex flex-col gap-3">
                                    {PIPELINE_STEPS.map((step) => {
                                        const isActive = step.id === currentStep;
                                        const isComplete = step.id < currentStep;
                                        return (
                                            <div
                                                key={step.id}
                                                className={`flex items-center gap-3 rounded-xl p-3 transition-all duration-500 ${
                                                    isActive
                                                        ? 'border border-red-500/30 bg-red-500/10 shadow-sm shadow-red-500/5'
                                                        : isComplete
                                                            ? 'border border-emerald-500/20 bg-emerald-500/5'
                                                            : 'border border-transparent opacity-40'
                                                }`}
                                            >
                                                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 transition-all ${
                                                    isActive
                                                        ? 'bg-red-500/20 text-red-500 ring-red-500/50'
                                                        : isComplete
                                                            ? 'bg-emerald-500/20 text-emerald-500 ring-emerald-500/50'
                                                            : 'bg-bg-elevated text-text-muted ring-border-base'
                                                }`}>
                                                    {isComplete ? (
                                                        <CheckCircle className="h-4 w-4" weight="bold" />
                                                    ) : isActive ? (
                                                        <CircleNotch className="h-4 w-4 animate-spin" weight="bold" />
                                                    ) : (
                                                        <span className="text-xs font-bold">{step.id}</span>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className={`text-sm font-bold ${isActive ? 'text-red-500' : isComplete ? 'text-emerald-500' : 'text-text-muted'}`}>
                                                        {step.label}
                                                    </p>
                                                    {isActive && (
                                                        <p className="text-xs text-red-400/80 mt-0.5 animate-pulse">
                                                            {step.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* ─── Analysis Stats ─── */}
                        {analysisStats && analysisComplete && (
                            <div className="rounded-2xl border border-border-base bg-bg-secondary p-5 shadow-sm animate-[fadeIn_0.3s_ease-out]">
                                <div className="mb-3 text-xs font-bold uppercase tracking-wider text-text-secondary">
                                    Analysis Summary
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-bg-elevated p-3 border border-border-base">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Frames Analyzed</span>
                                        <p className="text-lg font-black text-text-primary">{analysisStats.framesAnalyzed}</p>
                                    </div>
                                    <div className="rounded-xl bg-bg-elevated p-3 border border-border-base">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Duration</span>
                                        <p className="text-lg font-black text-text-primary">{analysisStats.duration}s</p>
                                    </div>
                                    <div className="rounded-xl bg-bg-elevated p-3 border border-border-base">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Violations Found</span>
                                        <p className="text-lg font-black text-red-500">{violations.length}</p>
                                    </div>
                                    <div className="rounded-xl bg-bg-elevated p-3 border border-border-base">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Challans</span>
                                        <p className="text-lg font-black text-emerald-500">
                                            {challansSaved ? violations.length : '—'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ─── Right Panel: Violations Output ─── */}
                    <div className="lg:col-span-3 flex flex-col gap-5">

                        <div className="rounded-2xl border border-border-base bg-bg-secondary shadow-sm min-h-[400px] flex flex-col">
                            <div className="flex items-center justify-between border-b border-border-base p-5">
                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-secondary">
                                    <Eye className="h-4 w-4" weight="duotone" />
                                    Detection Output
                                </div>
                                {violations.length > 0 && (
                                    <span className="flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-black text-red-500">
                                        <Warning className="h-3.5 w-3.5" weight="fill" />
                                        {violations.length} Violation{violations.length !== 1 ? 's' : ''} · {groupedViolations.length} Vehicle{groupedViolations.length !== 1 ? 's' : ''}
                                    </span>
                                )}
                            </div>

                            <div className="flex-1 p-5">
                                {/* Empty State */}
                                {!loading && violations.length === 0 && !analysisComplete && (
                                    <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-text-muted">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-bg-elevated ring-1 ring-border-base">
                                            <TrafficSignal className="h-8 w-8 opacity-40" weight="duotone" />
                                        </div>
                                        <p className="mt-3 text-sm font-bold">Awaiting Analysis</p>
                                        <p className="mt-1 text-xs text-center max-w-xs">
                                            Upload a traffic video and click "Analyze Video" to detect violations using Gemini AI
                                        </p>
                                    </div>
                                )}

                                {/* No violations found */}
                                {!loading && analysisComplete && violations.length === 0 && (
                                    <div className="flex flex-col items-center justify-center h-full min-h-[300px]">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/30">
                                            <CheckCircle className="h-8 w-8" weight="duotone" />
                                        </div>
                                        <p className="mt-3 text-sm font-bold text-emerald-600">No Violations Detected</p>
                                        <p className="mt-1 text-xs text-text-muted text-center max-w-xs">
                                            The AI analyzed the video and found no traffic violations.
                                        </p>
                                    </div>
                                )}

                                {/* Loading state in output */}
                                {loading && (
                                    <div className="flex flex-col items-center justify-center h-full min-h-[300px]">
                                        <div className="relative">
                                            <div className="h-20 w-20 rounded-full border-4 border-red-500/20 border-t-red-500 animate-spin" />
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <Scan className="h-8 w-8 text-red-500 animate-pulse" weight="duotone" />
                                            </div>
                                        </div>
                                        <p className="mt-4 text-sm font-bold text-text-primary">Analyzing video using AI...</p>
                                        <p className="mt-1 text-xs text-text-muted">This may take 30-60 seconds depending on video length</p>
                                    </div>
                                )}

                                {/* Violations List — Grouped by Number Plate */}
                                {!loading && violations.length > 0 && (
                                    <div className="flex flex-col gap-4">
                                        {paginatedGroups.map((group, index) => (
                                            <div
                                                key={(currentPage - 1) * ITEMS_PER_PAGE + index}
                                                onClick={() => setSelectedViolation(group)}
                                                className="group cursor-pointer rounded-2xl border border-border-base bg-gradient-to-r from-bg-elevated/80 to-bg-secondary p-5 shadow-sm transition-all hover:shadow-[0_0_30px_rgba(255,59,59,0.12)] hover:border-red-500/50 animate-[slideUp_0.4s_ease-out]"
                                                style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
                                            >
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex items-start gap-4">
                                                        {/* Snapshot Thumbnail */}
                                                        {group.snapshot ? (
                                                            <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-border-base bg-black">
                                                                <img
                                                                    src={`data:image/jpeg;base64,${group.snapshot}`}
                                                                    alt="Violation frame"
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            </div>
                                                        ) : (
                                                            <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-xl border border-border-base bg-bg-elevated">
                                                                <VideoCamera className="h-8 w-8 text-text-muted" weight="duotone" />
                                                            </div>
                                                        )}

                                                        <div className="min-w-0">
                                                            {/* All violation type badges */}
                                                            <div className="flex flex-wrap items-center gap-1.5 mb-2">
                                                                {group.violations.map((v, vi) => (
                                                                    <span key={vi} className="inline-flex items-center gap-1 rounded-full bg-red-500 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                                                                        <Warning className="h-3 w-3" weight="fill" />
                                                                        {v.violationType}
                                                                    </span>
                                                                ))}
                                                            </div>

                                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                                                                <span className="flex items-center gap-1.5 font-semibold text-text-primary">
                                                                    <Car className="h-4 w-4 text-text-muted" weight="duotone" />
                                                                    {group.vehicleType}
                                                                </span>
                                                                <span className="flex items-center gap-1.5 font-semibold text-text-primary">
                                                                    <Timer className="h-4 w-4 text-text-muted" weight="duotone" />
                                                                    {group.violations.length} offense{group.violations.length !== 1 ? 's' : ''}
                                                                </span>
                                                            </div>

                                                            <div className="mt-1.5 flex items-center gap-1.5">
                                                                <IdentificationCard className="h-4 w-4 text-text-muted" weight="duotone" />
                                                                <span className="text-sm font-black tracking-wider text-text-primary">
                                                                    {group.vehicleNumber || 'NOT DETECTED'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col items-end gap-1 shrink-0">
                                                        <span className="text-lg font-black text-red-600">
                                                            ₹{group.totalFine}
                                                        </span>
                                                        <span className="text-[10px] font-bold uppercase text-text-muted">Total Fine</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Challans Saved Confirmation */}
                                        {challansSaved && (
                                            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 animate-[fadeIn_0.3s_ease-out]">
                                                <span className="flex items-center gap-2 text-sm font-bold text-emerald-500">
                                                    <Receipt className="h-5 w-5" weight="duotone" />
                                                    {violations.length} Challan{violations.length !== 1 ? 's' : ''} auto-generated for {groupedViolations.length} vehicle{groupedViolations.length !== 1 ? 's' : ''}
                                                </span>
                                                <CheckCircle className="h-5 w-5 text-emerald-500" weight="fill" />
                                            </div>
                                        )}

                                        {/* Pagination Controls */}
                                        {totalPages > 1 && (
                                            <div className="mt-4 flex items-center justify-between border-t border-border-base pt-4 animate-[fadeIn_0.5s_ease-out]">
                                                <span className="text-sm font-bold text-text-secondary">
                                                    Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} – {Math.min(currentPage * ITEMS_PER_PAGE, groupedViolations.length)} of {groupedViolations.length} vehicles
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                                        disabled={currentPage === 1}
                                                        className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-border-base bg-bg-secondary text-text-primary transition-all hover:bg-bg-elevated disabled:opacity-50 disabled:hover:bg-bg-secondary"
                                                        aria-label="Previous page"
                                                    >
                                                        <CaretLeft className="h-4 w-4" weight="bold" />
                                                    </button>
                                                    
                                                    <div className="flex items-center gap-1">
                                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                                            <button
                                                                key={page}
                                                                onClick={() => setCurrentPage(page)}
                                                                className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold transition-all ${
                                                                    currentPage === page
                                                                        ? 'bg-slate-900 text-white shadow-md'
                                                                        : 'border border-transparent bg-transparent text-text-secondary hover:bg-bg-elevated'
                                                                }`}
                                                            >
                                                                {page}
                                                            </button>
                                                        ))}
                                                    </div>

                                                    <button
                                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                                        disabled={currentPage === totalPages}
                                                        className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-border-base bg-bg-secondary text-text-primary transition-all hover:bg-bg-elevated disabled:opacity-50 disabled:hover:bg-bg-secondary"
                                                        aria-label="Next page"
                                                    >
                                                        <CaretRight className="h-4 w-4" weight="bold" />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* ─── Grouped Violation Detail Modal ─── */}
            {selectedViolation && (
                <div
                    className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedViolation(null)}
                >
                    <div
                        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-border-base bg-bg-secondary p-8 shadow-2xl animate-[modalPop_0.25s_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedViolation(null)}
                            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-bg-elevated text-text-secondary transition-all hover:text-text-primary z-10"
                            aria-label="Close"
                        >
                            <X className="h-4 w-4" weight="bold" />
                        </button>

                        {/* Header */}
                        <div className="mb-5">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500 text-white ring-1 ring-red-600">
                                    <ShieldWarning className="h-6 w-6" weight="duotone" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-black text-text-primary">Vehicle Violation Report</h2>
                                    <span className="text-xs font-bold text-red-500 uppercase">
                                        {selectedViolation.violations?.length || 1} Offense{(selectedViolation.violations?.length || 1) !== 1 ? 's' : ''}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Snapshot */}
                        {selectedViolation.snapshot && (
                            <div className="mb-5 overflow-hidden rounded-xl border border-border-base bg-black">
                                <img
                                    src={`data:image/jpeg;base64,${selectedViolation.snapshot}`}
                                    alt="Violation snapshot"
                                    className="w-full max-h-56 object-contain"
                                />
                            </div>
                        )}

                        {/* Vehicle Info */}
                        <div className="grid grid-cols-2 gap-3 mb-5">
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Vehicle Type</div>
                                <div className="flex items-center gap-1.5 text-sm font-black text-text-primary">
                                    <Car className="h-4 w-4 text-text-muted" weight="duotone" />
                                    {selectedViolation.vehicleType}
                                </div>
                            </div>
                            <div className="rounded-xl border border-border-base bg-bg-elevated p-4">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Number Plate</div>
                                <div className="flex items-center gap-1.5 text-sm font-black text-text-primary">
                                    <IdentificationCard className="h-4 w-4 text-text-muted" weight="duotone" />
                                    {selectedViolation.vehicleNumber || 'N/A'}
                                </div>
                            </div>
                        </div>

                        {/* Individual Offenses List */}
                        <div className="mb-5">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-3">Offenses</div>
                            <div className="flex flex-col gap-2">
                                {(selectedViolation.violations || [selectedViolation]).map((v, i) => (
                                    <div key={i} className="flex items-center justify-between rounded-xl border border-border-base bg-bg-elevated p-3.5 transition-all">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
                                                <Warning className="h-4 w-4" weight="fill" />
                                            </div>
                                            <div className="min-w-0">
                                                <span className="text-sm font-bold text-text-primary block">{v.violationType}</span>
                                                <span className="text-xs text-text-muted flex items-center gap-1.5 mt-0.5">
                                                    <Timer className="h-3 w-3" weight="duotone" />
                                                    {v.timestamp}
                                                    {v.trafficLightState && (
                                                        <>
                                                            <span className="text-text-muted">·</span>
                                                            <TrafficSignal className="h-3 w-3" weight="duotone" />
                                                            <span className={`uppercase text-[10px] font-bold ${
                                                                v.trafficLightState === 'red' ? 'text-red-500' : v.trafficLightState === 'green' ? 'text-emerald-500' : 'text-amber-500'
                                                            }`}>{v.trafficLightState}</span>
                                                        </>
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-black text-red-600 shrink-0">
                                            ₹{FINE_AMOUNTS[v.violationType] || 500}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Total Fine */}
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 block">Total Fine</span>
                                <span className="text-sm font-bold text-red-700 flex items-center gap-1 mt-0.5">
                                    <MapPin className="h-3.5 w-3.5" weight="duotone" />
                                    Junction A — Main Signal
                                </span>
                            </div>
                            <span className="text-3xl font-black text-red-600">
                                ₹{selectedViolation.totalFine || (FINE_AMOUNTS[selectedViolation.violationType] || 500)}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(16px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes modalPop {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                @media (prefers-reduced-motion: reduce) {
                    @keyframes fadeIn { from, to { opacity: 1; } }
                    @keyframes slideUp { from, to { opacity: 1; transform: none; } }
                    @keyframes modalPop { from, to { opacity: 1; transform: none; } }
                }
            `}} />
        </>
    );
};

export default ViolationDetection;

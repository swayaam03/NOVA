import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';
import axios from 'axios';

const MLTest = () => {
    const { token, role } = useAuth();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    // Ensure role access (Admin and Police only allowed)
    if (role !== 'Admin' && role !== 'Traffic Police') {
        navigate('/dashboard');
        return null;
    }

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            // Check extension roughly
            if (!selectedFile.name.match(/\.(mp4|mov)$/i)) {
                setError("Please select a valid .mp4 or .mov video file.");
                return;
            }
            setFile(selectedFile);
            setPreviewUrl(URL.createObjectURL(selectedFile));
            setError(null);
            setResult(null);
        }
    };

    const handleAnalyze = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('video', file);

        try {
            // In a real app, URL should come from an environment variable (e.g. import.meta.env.VITE_API_BASE_URL)
            const response = await axios.post('http://localhost:5000/api/ml/analyze', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });

            setResult(response.data.data); // data element from the response wrapper
        } catch (err) {
            console.error("ML Analysis Error:", err);
            setError(err.response?.data?.message || "An error occurred while analyzing the video.");
        } finally {
            setLoading(false);
        }
    };

    const clearSelection = () => {
        setFile(null);
        setPreviewUrl(null);
        setResult(null);
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 md:pl-72 font-sans transition-all duration-300">
            <Sidebar />
            <div className="max-w-[1400px] mx-auto min-h-[calc(100vh-48px)] flex flex-col gap-6">

                <div className="relative z-50">
                    <TopBar />
                </div>

                <div className="flex-1 flex flex-col items-center justify-center gap-6 pb-20">
                    <div className="w-full max-w-4xl bg-white p-8 rounded-3xl shadow-modern border border-gray-100 flex flex-col backdrop-blur-sm">

                        <div className="flex items-center justify-between border-b pb-4 mb-6">
                            <h2 className="text-2xl font-black text-gray-800">ML Video Testing</h2>
                            {role && <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-bold">{role}</span>}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                            {/* Upload Section */}
                            <div className="space-y-6">
                                <div className="text-sm font-bold text-gray-500 uppercase tracking-wider">Video Input</div>

                                {!file ? (
                                    <div
                                        className="border-2 border-dashed border-gray-300 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                        <p className="text-gray-600 font-medium">Click to upload traffic video</p>
                                        <p className="text-gray-400 text-xs mt-2">.mp4, .mov supported</p>
                                    </div>
                                ) : (
                                    <div className="rounded-2xl overflow-hidden shadow-sm border border-gray-200 bg-black relative">
                                        <video src={previewUrl} controls className="w-full max-h-64 object-contain" />
                                        <button
                                            onClick={clearSelection}
                                            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow transition-colors"
                                            disabled={loading}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                )}

                                <input
                                    type="file"
                                    accept=".mp4,.mov"
                                    className="hidden"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                />

                                {error && <div className="text-red-500 text-sm font-medium bg-red-50 p-3 rounded-xl border border-red-100">{error}</div>}

                                <button
                                    onClick={handleAnalyze}
                                    disabled={!file || loading}
                                    className={`w-full py-4 rounded-xl font-bold text-lg text-white shadow-md transition-all flex items-center justify-center gap-2 ${(!file || loading) ? 'bg-gray-300 cursor-not-allowed' : 'bg-gray-900 hover:bg-gray-800'}`}
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Processing ML...
                                        </>
                                    ) : (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                            </svg>
                                            Analyze Video
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Analysis Result Section */}
                            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
                                <div className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">ML Telemetry Output</div>

                                {!result && !loading && (
                                    <div className="h-full min-h-[250px] flex flex-col items-center justify-center text-gray-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <p>Output will appear here</p>
                                    </div>
                                )}

                                {loading && (
                                    <div className="h-full min-h-[250px] flex flex-col items-center justify-center text-gray-400">
                                        <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mb-4"></div>
                                        <p className="animate-pulse">Running YOLOv8 Interference...</p>
                                    </div>
                                )}

                                {result && !loading && (
                                    <div className="space-y-4 animate-fade-in">

                                        {/* Emergency Badge */}
                                        {result.ambulanceDetected && (
                                            <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center justify-between shadow-sm">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-red-800">Ambulance Detected!</p>
                                                        <p className="text-red-600 text-xs font-semibold">
                                                            Lane: {result.activeAmbulanceLane || "Unknown"} | Confidence: {(result.ambulanceConfidence * 100).toFixed(0)}%
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="bg-red-600 animate-pulse w-3 h-3 rounded-full block"></span>
                                            </div>
                                        )}

                                        {/* Performance Metrics */}
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-center">
                                                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Inference Time</span>
                                                <span className="font-black text-xl text-gray-900">{result.inferenceTimeMs} <span className="text-sm font-medium text-gray-400">ms</span></span>
                                            </div>
                                            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-center">
                                                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Frames Analyzed</span>
                                                <span className="font-black text-xl text-gray-900">{result.framesProcessed}</span>
                                            </div>
                                        </div>

                                        {/* Multi-Lane Distribution */}
                                        <div>
                                            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-2 mt-4">Lane Density</span>
                                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                                {result.lanes && result.lanes.map((lane, index) => (
                                                    <div key={lane.laneId} className={`p-4 flex items-center justify-between ${index !== result.lanes.length - 1 ? 'border-b border-gray-100' : ''}`}>
                                                        <div className="flex items-center gap-3">
                                                            <span className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 font-bold flex items-center justify-center text-sm">{lane.laneId}</span>
                                                            <span className="font-bold text-gray-700">Lane {lane.laneId}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-black text-lg text-gray-900">{lane.vehicleCount}</span>
                                                            <span className="text-xs text-gray-400">vehicles</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MLTest;

import React, { useState } from 'react';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';

const Settings = () => {
    // Form States
    const [ambulanceInfo, setAmbulanceInfo] = useState({
        id: 'AMB-104',
        driverName: 'Rajesh Kumar',
        registrationNumber: 'MH-01-AB-1234'
    });

    const [hospitalBase, setHospitalBase] = useState('kem');

    const [alerts, setAlerts] = useState({
        routeGenerated: true,
        trafficWarnings: true,
        missionCompletion: false
    });

    const [isSaving, setIsSaving] = useState(false);
    const [showSuccessMsj, setShowSuccessMsj] = useState(false);

    const handleSave = () => {
        setIsSaving(true);
        // Mock save delay
        setTimeout(() => {
            setIsSaving(false);
            setShowSuccessMsj(true);
            setTimeout(() => setShowSuccessMsj(false), 3000);
        }, 800);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 md:pl-72 font-sans transition-all duration-300">
            <Sidebar />
            <div className="max-w-[1400px] mx-auto min-h-[calc(100vh-48px)] flex flex-col gap-6">

                {/* Header Section */}
                <div className="relative z-[9999] mb-4">
                    <TopBar />
                </div>

                <div className="flex-1 flex flex-col gap-6 pb-20">

                    {/* Header Row */}
                    <div className="flex justify-between items-end">
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight">System Configuration</h1>
                            <p className="text-gray-500 font-medium mt-1">Manage unit details, preferences, and notifications.</p>
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className={`px-8 py-3 rounded-xl font-bold text-white transition-all shadow-md active:scale-95 flex items-center gap-2 ${isSaving ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'}`}
                        >
                            {isSaving ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                    Save Configuration
                                </>
                            )}
                        </button>
                    </div>

                    {/* Success Toast */}
                    {showSuccessMsj && (
                        <div className="bg-green-100 border border-green-200 text-green-700 px-4 py-3 rounded-xl shadow-sm flex items-center gap-3 animate-fade-in-up">
                            <span className="text-xl">✅</span>
                            <span className="font-semibold text-sm">Settings saved successfully.</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

                        {/* 1. Ambulance Information */}
                        <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col gap-5 backdrop-blur-sm">
                            <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 flex items-center gap-2">
                                <span className="text-xl">🚑</span> Ambulance Information
                            </h3>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Ambulance ID</label>
                                <input
                                    type="text"
                                    value={ambulanceInfo.id}
                                    onChange={e => setAmbulanceInfo({ ...ambulanceInfo, id: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                    placeholder="e.g. AMB-101"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Driver Name</label>
                                <input
                                    type="text"
                                    value={ambulanceInfo.driverName}
                                    onChange={e => setAmbulanceInfo({ ...ambulanceInfo, driverName: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                    placeholder="Enter driver name"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Vehicle Registration Number</label>
                                <input
                                    type="text"
                                    value={ambulanceInfo.registrationNumber}
                                    onChange={e => setAmbulanceInfo({ ...ambulanceInfo, registrationNumber: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900 uppercase"
                                    placeholder="e.g. MH-XX-XX-XXXX"
                                />
                            </div>
                        </div>

                        {/* Right column container */}
                        <div className="flex flex-col gap-6">

                            {/* 2. Hospital Base */}
                            <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col gap-5 backdrop-blur-sm">
                                <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 flex items-center gap-2">
                                    <span className="text-xl">🏥</span> Hospital Base
                                </h3>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-semibold text-gray-600 ml-1">Default Hospital Location</label>
                                    <select
                                        value={hospitalBase}
                                        onChange={e => setHospitalBase(e.target.value)}
                                        className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-gray-900"
                                    >
                                        <option value="kem">KEM Hospital (Parel)</option>
                                        <option value="sion">Sion Hospital</option>
                                        <option value="andheri">Andheri Hospital</option>
                                        <option value="bandra">Bandra Clinic</option>
                                        <option value="colaba">Colaba Emergency Center</option>
                                    </select>
                                </div>
                            </div>


                        </div>
                    </div> {/* End Grid 1 */}

                    {/* 4. Notification Alerts (Full width across bottom layout) */}
                    <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col gap-5 backdrop-blur-sm">
                        <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 flex items-center gap-2">
                            <span className="text-xl">🔔</span> Notification Alerts
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            {/* Toggle 1 */}
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <div className="flex flex-col pr-4">
                                    <span className="font-bold text-gray-900 text-sm">Route Generated Alerts</span>
                                    <span className="text-xs font-medium text-gray-500 mt-1">Receive push notification when a route starts.</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={alerts.routeGenerated}
                                        onChange={() => setAlerts(prev => ({ ...prev, routeGenerated: !prev.routeGenerated }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>

                            {/* Toggle 2 */}
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <div className="flex flex-col pr-4">
                                    <span className="font-bold text-gray-900 text-sm">Traffic Warnings</span>
                                    <span className="text-xs font-medium text-gray-500 mt-1">Alerts on sudden heavy traffic encounters.</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={alerts.trafficWarnings}
                                        onChange={() => setAlerts(prev => ({ ...prev, trafficWarnings: !prev.trafficWarnings }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>

                            {/* Toggle 3 */}
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <div className="flex flex-col pr-4">
                                    <span className="font-bold text-gray-900 text-sm">Mission Completion</span>
                                    <span className="text-xs font-medium text-gray-500 mt-1">Confirmation alert upon arrival at base.</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={alerts.missionCompletion}
                                        onChange={() => setAlerts(prev => ({ ...prev, missionCompletion: !prev.missionCompletion }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>

                        </div>
                    </div> {/* End Notifications */}
                    <div className="bg-white p-6 rounded-3xl shadow-modern border border-gray-100 flex flex-col gap-5 backdrop-blur-sm mt-6">
                        <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-4 flex items-center gap-2">
                            <span className="text-xl">📡</span> System Status
                        </h3>
                        <ul className="list-disc list-inside text-gray-700 space-y-1">
                            <li>● Connected to Traffic Control</li>
                            <li>● GPS Active</li>
                            <li>● ML Traffic Feed Online</li>
                        </ul>
                    </div>

                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(15px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fade-in-up {
                    animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}} />
        </div>
    );
};

export default Settings;

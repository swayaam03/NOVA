import React from 'react';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';

const Logs = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 md:pl-72 font-sans flex flex-col transition-all duration-300">
            <Sidebar />
            <div className="max-w-[1400px] mx-auto w-full flex-1 flex flex-col gap-6">
                <TopBar />
                <div className="flex-1 bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">System Logs</h2>
                    <p className="text-gray-600">Logs data will be displayed here.</p>
                </div>
            </div>
        </div>
    );
};

export default Logs;

import React from 'react';
import TopBar from '../components/TopBar';


const Logs = () => {
    return (
        <>
            <TopBar />
            <div className="flex-1 bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">System Logs</h2>
                <p className="text-gray-600">Logs data will be displayed here.</p>
            </div>
        </>
    );
};

export default Logs;

import React from 'react';

const Analytics = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md text-center border-t-4 border-indigo-600">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">System Analytics</h2>
                <p className="text-gray-600">This area is restricted to Admin users.</p>
            </div>
        </div>
    );
};

export default Analytics;

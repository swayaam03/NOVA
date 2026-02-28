import React from 'react';

const Control = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md text-center border-t-4 border-indigo-600">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Master Override Control</h2>
                <p className="text-gray-600">Access granted to Admin and Police roles.</p>
            </div>
        </div>
    );
};

export default Control;

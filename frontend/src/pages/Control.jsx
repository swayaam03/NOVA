import React from 'react';

const Control = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-bg-elevated/50">
            <div className="bg-bg-secondary p-8 rounded-xl shadow-lg w-full max-w-md text-center border-t-4 border-indigo-600">
                <h2 className="text-2xl font-bold text-text-primary mb-2">Master Override Control</h2>
                <p className="text-text-secondary">Access granted to Admin and Police roles.</p>
            </div>
        </div>
    );
};

export default Control;

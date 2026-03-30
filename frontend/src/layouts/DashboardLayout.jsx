import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const DashboardLayout = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className={`min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6 font-sans flex flex-col transition-all duration-300 ${isCollapsed ? 'md:pl-28' : 'md:pl-72'
            }`}>
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
            <div className="max-w-[1400px] mx-auto w-full flex-1 flex flex-col gap-6">
                <Outlet />
            </div>
        </div>
    );
};

export default DashboardLayout;

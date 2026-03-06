import React from 'react';
import { useAuth } from '../context/AuthContext';
import AdminNavigation from './AdminNavigation';
import AmbulanceNavigation from './AmbulanceNavigation';

const BottomNavigation = () => {
    const { role } = useAuth();

    // Check if the user is an admin or traffic police
    const isAdmin = ['admin', 'traffic police'].includes(role?.toLowerCase());

    return isAdmin ? <AdminNavigation /> : <AmbulanceNavigation />;
};

export default BottomNavigation;

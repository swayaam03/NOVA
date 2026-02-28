import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { token, role, loading } = useAuth();

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen text-gray-500">Loading auth state...</div>;
    }

    // Not authenticated? Redirect to login.
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Authenticated but wrong role? Redirect to default dashboard.
    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to="/dashboard" replace />;
    }

    // Authorized. Render the nested routes.
    return <Outlet />;
};

export default ProtectedRoute;

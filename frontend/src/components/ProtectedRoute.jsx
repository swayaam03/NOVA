import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { isAuthenticated, role, loading } = useAuth();

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen text-text-secondary">Loading auth state...</div>;
    }

    // Not authenticated? Redirect to login.
    if (!isAuthenticated) {
        console.log("ProtectedRoute: Not authenticated. Redirecting to login.");
        return <Navigate to="/login" replace />;
    }

    // Authenticated but wrong role? Redirect to correct dashboard.
    if (allowedRoles && !allowedRoles.includes(role)) {
        console.log(`ProtectedRoute: Role ${role} not allowed here. Redirecting.`);
        const redirectTo = role === 'People' ? '/people' : '/dashboard';
        return <Navigate to={redirectTo} replace />;
    }

    // Authorized. Render the nested routes.
    console.log("ProtectedRoute: Authorized. Rendering route.");
    return <Outlet />;
};

export default ProtectedRoute;

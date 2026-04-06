import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { apiUrl } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyToken = async () => {
            const storedToken = sessionStorage.getItem('token');
            if (storedToken) {
                console.log('Checking token...');
                try {
                    const decoded = jwtDecode(storedToken);
                    // Basic sanity check first
                    if (decoded.exp * 1000 > Date.now()) {
                        // Robust backend validation
                        const response = await fetch(apiUrl('/api/auth/me'), {
                            headers: {
                                'Authorization': `Bearer ${storedToken}`
                            }
                        });

                        if (response.ok) {
                            console.log('Token verified successfully with backend.');
                            setToken(storedToken);
                            setRole(decoded.role);
                            setUser({ id: decoded.id, email: decoded.email });
                        } else {
                            console.warn('Backend rejected token. Clearing auth state.');
                            sessionStorage.removeItem('token');
                        }
                    } else {
                        console.warn('Token expired locally. Clearing auth state.');
                        sessionStorage.removeItem('token');
                    }
                } catch (err) {
                    console.error('Invalid token found in local storage or network error:', err);
                    sessionStorage.removeItem('token');
                }
            } else {
                console.log('No token found on initial load.');
            }
            setLoading(false);
        };

        verifyToken();
    }, []);

    const login = (newToken) => {
        sessionStorage.setItem('token', newToken);
        const decoded = jwtDecode(newToken);
        setToken(newToken);
        setRole(decoded.role);
        setUser({ id: decoded.id, email: decoded.email });
    };

    const logout = () => {
        sessionStorage.removeItem('token');
        setToken(null);
        setRole(null);
        setUser(null);
    };

    const isAuthenticated = !!token;

    const value = {
        user,
        role,
        token,
        isAuthenticated,
        login,
        logout,
        loading
    };

    return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

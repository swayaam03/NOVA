import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
            try {
                const decoded = jwtDecode(storedToken);
                // Verify token expiration securely on frontend (backend remains authority)
                if (decoded.exp * 1000 > Date.now()) {
                    setToken(storedToken);
                    setRole(decoded.role);
                    setUser({ id: decoded.id, email: decoded.email }); // Assuming email is in payload
                } else {
                    localStorage.removeItem('token');
                }
            } catch (err) {
                console.error('Invalid token found in local storage');
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    }, []);

    const login = (newToken) => {
        localStorage.setItem('token', newToken);
        const decoded = jwtDecode(newToken);
        setToken(newToken);
        setRole(decoded.role);
        setUser({ id: decoded.id, email: decoded.email });
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setRole(null);
        setUser(null);
    };

    const value = {
        user,
        role,
        token,
        login,
        logout,
        loading
    };

    return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchAPI } from './api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem('jwt');
            if (token) {
                try {
                    const userData = await fetchAPI('/users/me');
                    setUser(userData);
                } catch (error) {
                    localStorage.removeItem('jwt');
                }
            }
            setLoading(false);
        };
        checkUser();
    }, []);

    const login = async (identifier, password) => {
        const data = await fetchAPI('/auth/local', {
            method: 'POST',
            body: JSON.stringify({ identifier, password })
        });
        localStorage.setItem('jwt', data.jwt);
        setUser(data.user);
    };

    const register = async (username, email, password) => {
        const data = await fetchAPI('/auth/local/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });
        localStorage.setItem('jwt', data.jwt);
        setUser(data.user);
    };

    const logout = () => {
        localStorage.removeItem('jwt');
        setUser(null);
    };

    if (loading) return <div>Loading...</div>;

    return (
        <AuthContext.Provider value={{ user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

import { useState, useEffect, createContext } from 'react';
import api from '../services/api.js';

const AuthContext = createContext();
export default AuthContext; // Default export

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const login = async (username, password) => {
        try {
            const response = await api.post('/auth/login', { username, password });
            const { accessToken } = response.data;

            localStorage.setItem('accessToken', accessToken);
            setUser({ username, isAuthenticated: true });

            return { success: true };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.response?.data?.message || 'Login failed'
            };
        }
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
            localStorage.removeItem('accessToken');
            setUser(null);
            return { success: true };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.response?.data?.message || 'Logout failed'
            };
        }
    };

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await api.post('/auth/refresh');
                const { accessToken } = response.data;
                localStorage.setItem('accessToken', accessToken);

                const payload = JSON.parse(atob(accessToken.split('.')[1]));
                // FIXED: Changed 'authenticated' to 'isAuthenticated' to match login
                setUser({ username: payload.username, isAuthenticated: true });
            } catch (err) {
                console.error('Refresh failed', err);
                localStorage.removeItem('accessToken');
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
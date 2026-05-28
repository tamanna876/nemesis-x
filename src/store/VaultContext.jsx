// src/store/VaultContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

// Allow the frontend to target an API base via Vite env or fall back to relative paths
const API_BASE = import.meta.env.VITE_API_BASE || '';

const VaultContext = createContext();

export const VaultProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [panicMode, setPanicMode] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('nemesis_theme') || 'default');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('nemesis_theme', theme);
    }, [theme]);

    const secureFetch = async (url, options = {}) => {
        const defaultOptions = {
            headers: { 'Content-Type': 'application/json' },
            // include credentials so cookie-based auth works across domains when allowed by CORS
            credentials: 'include',
            ...options,
        };
        
        try {
            const response = await fetch(url, defaultOptions);
            const contentType = response.headers.get("content-type");
            
            if (contentType && contentType.includes("application/json")) {
                const json = await response.json();
                
                if (json.success === false) {
                    throw new Error(json.error || 'Security Exception Detected');
                }

                return {
                    ok: response.ok,
                    status: response.status,
                    json: async () => json.data || json
                };
            }
            return response;
        } catch (err) {
            console.error('SECURE FETCH EXCEPTION:', err.message);
            throw err;
        }
    };

    const checkAuth = async () => {
        try {
            const res = await secureFetch(`${API_BASE}/api/auth/status`);
            if (res.ok) {
                const data = await res.json();
                setUser(data.user);
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
            }
        } catch (err) {
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const login = async (username, password) => {
        const res = await secureFetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });
        
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || errorData.error || 'Connection Refused by Nemesis-X');
        }

        const data = await res.json();
        if (data.requiresMFA) return { requiresMFA: true, token: data.token };
        
        // Manually set state for immediate transition
        setUser(data.user || { username, role: data.role || 'user' });
        setIsAuthenticated(true);
        
        return { success: true };
    };

    const logout = async () => {
        await secureFetch(`${API_BASE}/api/auth/logout`, { method: 'POST' });
        setUser(null);
        setIsAuthenticated(false);
    };

    const initiatePanic = async () => {
        setPanicMode(true);
        // In a real app, we would hit a backend endpoint to kill all sessions
        try {
            await secureFetch(`${API_BASE}/api/admin/sessions/all`, { method: 'DELETE' });
        } catch (e) {}
    };

    return (
        <VaultContext.Provider value={{ user, isAuthenticated, loading, panicMode, setPanicMode, theme, setTheme, initiatePanic, login, logout, secureFetch, checkAuth }}>
            {children}
        </VaultContext.Provider>
    );
};

export const useVault = () => useContext(VaultContext);

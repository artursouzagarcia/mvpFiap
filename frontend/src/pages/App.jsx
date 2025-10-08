import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Login } from './Login.jsx';
import { Register } from './Register.jsx';
import { Chat } from './Chat.jsx';
import { Box, CircularProgress } from '@mui/material';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Memory } from './Memory.jsx';
import { Profile } from './Profile.jsx';

// Contexto de autenticação simples
const AuthContext = createContext(null);
export function useAuth() {
    return useContext(AuthContext);
}

function AuthProvider({ children }) {
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Carrega token salvo (ex: localStorage)
    useEffect(() => {
        const stored = localStorage.getItem('auth_token');
        if (stored) setToken(stored);
        setLoading(false);
    }, []);

    const login = useCallback((t) => {
        setToken(t);
        localStorage.setItem('auth_token', t);
    }, []);

    const logout = useCallback(() => {
        setToken(null);
        localStorage.removeItem('auth_token');
    }, []);

    const value = { token, login, logout };
    if (loading) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Rota protegida
function PrivateRoute({ children }) {
    const { token } = useAuth();
    const location = useLocation();
    if (!token) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }
    return children;
}

// Layout de autenticação reutilizável
function AuthLayout({ children }) {
    return (
        <Box sx={{ maxWidth: 480, mx: 'auto', p: 3 }}>
            <h1 style={{ textAlign: 'center', marginBottom: 24 }}>🧠 synapseAI</h1>
            {children}
        </Box>
    );
}

function LoginPage() {
    const { login, token } = useAuth();
    if (token) return <Navigate to="/chat" replace />;
    return (
        <AuthLayout>
            <Login onLogin={login} />
        </AuthLayout>
    );
}

function RegisterPage() {
    const { login, token } = useAuth();
    if (token) return <Navigate to="/chat" replace />;
    return (
        <AuthLayout>
            <Register onRegistered={login} />
        </AuthLayout>
    );
}

function ChatPage() {
    const { token, logout } = useAuth();
    return (
        <Box sx={{ height: '100vh', width: '100vw' }}>
            <Chat token={token} onLogout={logout} />
        </Box>
    );
}

export const App = () => {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/" element={<Navigate to="/chat" replace />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route
                        path="/chat"
                        element={
                            <PrivateRoute>
                                <ChatPage />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/memory"
                        element={
                            <PrivateRoute>
                                <Box sx={{ height: '100vh', width: '100vw' }}>
                                    <Memory />
                                </Box>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <PrivateRoute>
                                <Box sx={{ height: '100vh', width: '100vw' }}>
                                    <Profile />
                                </Box>
                            </PrivateRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
};

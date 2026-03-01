/* ==========================================================================
   TurnoLibre — App Router Configuration
   ========================================================================== */

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { PublicRoute } from './components/layout/PublicRoute';
import { ToastContainer } from './components/ui/Toast';
import { useAuthStore } from './stores/authStore';
import { useReservationStore } from './stores/reservationStore';

import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { PoolReservationPage } from './pages/PoolReservationPage';
import { QuinchoReservationPage } from './pages/QuinchoReservationPage';
import { MyReservationsPage } from './pages/MyReservationsPage';
import { AdminPage } from './pages/AdminPage';
import { ProfilePage } from './pages/ProfilePage';

const App: React.FC = () => {
    const checkSession = useAuthStore((state) => state.checkSession);
    const isLoadingAuth = useAuthStore((state) => state.isLoading);
    const fetchReservations = useReservationStore((state) => state.fetchReservations);

    useEffect(() => {
        checkSession();
        fetchReservations();
    }, [checkSession, fetchReservations]);

    if (isLoadingAuth) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100vh',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#E8DED4',
            }}>
                <img
                    src="/logo-sidebar.png"
                    alt="Cargando..."
                    style={{
                        maxWidth: '280px',
                        mixBlendMode: 'darken',
                        animation: 'pulse 2s ease-in-out infinite',
                    }}
                />
                <style>{`@keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.7; transform: scale(0.97); } }`}</style>
            </div>
        );
    }

    return (
        <BrowserRouter>
            <ToastContainer />
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
                <Route path="/recuperar" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
                <Route path="/restablecer" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />

                {/* Protected routes within AppShell */}
                <Route
                    element={
                        <ProtectedRoute>
                            <AppShell />
                        </ProtectedRoute>
                    }
                >
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/piscina" element={<PoolReservationPage />} />
                    <Route path="/quincho" element={<QuinchoReservationPage />} />
                    <Route path="/mis-reservas" element={<MyReservationsPage />} />
                    <Route path="/perfil" element={<ProfilePage />} />
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute requireAdmin>
                                <AdminPage />
                            </ProtectedRoute>
                        }
                    />
                </Route>

                {/* Default redirect */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;

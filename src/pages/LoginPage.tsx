/* ==========================================================================
   TurnoLibre — Login Page (P-01)
   Warm background with centered card, matching the mockup aesthetic
   ========================================================================== */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import './LoginPage.css';

export const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, isLoading, error, clearError } = useAuthStore();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            // error is displayed from store state
        }
    };

    return (
        <div className="login-page">
            <div className="login-page__bg-shapes">
                <div className="login-page__shape login-page__shape--1" />
                <div className="login-page__shape login-page__shape--2" />
                <div className="login-page__shape login-page__shape--3" />
            </div>

            <div className="login-page__card animate-scale-in">
                <div className="login-page__header">
                    <img src="/logo-turnolibre.png" alt="Turno Libre Logo" className="login-page__logo-img" />
                </div>

                <form onSubmit={handleSubmit} className="login-page__form">
                    <Input
                        label="Correo electrónico"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tu@email.com"
                        required
                        autoComplete="email"
                    />

                    <div style={{ marginBottom: '1rem' }}>
                        <Input
                            label="Contraseña"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            autoComplete="current-password"
                        />
                        <div style={{ textAlign: 'right', marginTop: '0.25rem' }}>
                            <Link to="/recuperar" style={{ fontSize: '0.875rem', color: 'var(--primary)', textDecoration: 'none' }}>
                                ¿Olvidaste tu contraseña?
                            </Link>
                        </div>
                    </div>

                    {error && <p className="login-page__error">{error}</p>}

                    <Button type="submit" fullWidth isLoading={isLoading} size="lg">
                        Iniciar sesión
                    </Button>
                </form>

                <p className="login-page__footer">
                    ¿No tenés cuenta?{' '}
                    <Link to="/register">Registrate</Link>
                </p>
            </div>
        </div>
    );
};

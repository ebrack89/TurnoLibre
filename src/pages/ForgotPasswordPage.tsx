/* ==========================================================================
   TurnoLibre — Forgot Password Page
   ========================================================================== */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { showToast } from '../components/ui/Toast';
import './LoginPage.css'; /* reuse login styles */

export const ForgotPasswordPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;

        setIsLoading(true);
        // Simular llamada a API para enviar correo
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setIsLoading(false);

        setEmailSent(true);
        showToast('success', 'Correo de recuperación enviado (Simulación)');
    };

    return (
        <div className="login-page">
            <div className="login-page__bg-shapes">
                <div className="login-page__shape login-page__shape--1" />
                <div className="login-page__shape login-page__shape--2" />
            </div>

            <div className="login-page__card animate-scale-in">
                <div className="login-page__header">
                    <div className="login-page__logo">🔒</div>
                    <h1 className="login-page__title">Recuperar Contraseña</h1>
                    <p className="login-page__subtitle">Ingresá tu correo electrónico para recibir un enlace de recuperación.</p>
                </div>

                {emailSent ? (
                    <div className="login-page__form" style={{ textAlign: 'center', marginTop: '1rem' }}>
                        <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                            <h3 style={{ color: '#0369a1', marginBottom: '0.5rem', fontSize: '1.1rem' }}>📬 Bandeja de entrada (Demo)</h3>
                            <p style={{ color: '#0c4a6e', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                Has recibido un correo de TurnoLibre en <strong>{email}</strong> con las instrucciones.
                            </p>
                            <Link to={`/restablecer?email=${encodeURIComponent(email)}`} style={{ display: 'inline-block', background: '#0284c7', color: 'white', padding: '0.5rem 1rem', borderRadius: '4px', textDecoration: 'none', fontWeight: 500 }}>
                                Enlace de recuperación
                            </Link>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="login-page__form">
                        <Input
                            label="Correo electrónico"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu@email.com"
                            required
                        />

                        <Button type="submit" fullWidth isLoading={isLoading} size="lg">
                            Enviar Enlace
                        </Button>
                    </form>
                )}

                <p className="login-page__footer" style={{ marginTop: '1.5rem' }}>
                    <Link to="/login">Volver a Iniciar sesión</Link>
                </p>
            </div>
        </div>
    );
};

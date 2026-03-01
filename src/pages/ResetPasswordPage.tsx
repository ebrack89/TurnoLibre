/* ==========================================================================
   TurnoLibre — Reset Password Page
   ========================================================================== */

import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { showToast } from '../components/ui/Toast';
import './LoginPage.css';

export const ResetPasswordPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const email = searchParams.get('email') || ''; // Usamos el email por URL en el entorno mock

    const [form, setForm] = useState({
        password: '',
        confirmPassword: '',
    });
    const [error, setError] = useState('');
    const { changePassword, isLoading } = useAuthStore();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (form.password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            return;
        }

        if (form.password !== form.confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }

        if (!email) {
            setError('Enlace inválido o expirado');
            return;
        }

        await changePassword(email, form.password);
        showToast('success', '¡Tu contraseña ha sido actualizada con éxito!');
        navigate('/login');
    };

    return (
        <div className="login-page">
            <div className="login-page__bg-shapes">
                <div className="login-page__shape login-page__shape--1" />
                <div className="login-page__shape login-page__shape--2" />
            </div>

            <div className="login-page__card animate-scale-in">
                <div className="login-page__header">
                    <div className="login-page__logo">🔑</div>
                    <h1 className="login-page__title">Nueva Contraseña</h1>
                    <p className="login-page__subtitle">Ingresá tu nueva clave para la cuenta <strong>{email}</strong></p>
                </div>

                <form onSubmit={handleSubmit} className="login-page__form">
                    <Input
                        label="Nueva contraseña"
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Mínimo 6 caracteres"
                        required
                    />

                    <Input
                        label="Confirmar nueva contraseña"
                        type="password"
                        value={form.confirmPassword}
                        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                        placeholder="Repetir contraseña"
                        required
                    />

                    {error && <p className="login-page__error">{error}</p>}

                    <Button type="submit" fullWidth isLoading={isLoading} size="lg">
                        Actualizar Contraseña
                    </Button>
                </form>
            </div>
        </div>
    );
};

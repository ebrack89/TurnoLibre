/* ==========================================================================
   TurnoLibre — Register Page (P-02)
   ========================================================================== */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import './LoginPage.css'; /* reuse login styles */

export const RegisterPage: React.FC = () => {
    const [form, setForm] = useState({
        fullName: '',
        floor: '',
        apartment: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const { register, isLoading, error, clearError } = useAuthStore();
    const navigate = useNavigate();

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!form.fullName.trim()) newErrors.fullName = 'El nombre es obligatorio';
        if (!form.floor) newErrors.floor = 'El piso es obligatorio';
        if (!form.apartment.trim()) newErrors.apartment = 'El departamento es obligatorio';
        if (!form.email.trim()) newErrors.email = 'El email es obligatorio';
        if (!form.password) newErrors.password = 'La contraseña es obligatoria';
        if (form.password.length < 6) newErrors.password = 'Mínimo 6 caracteres';
        if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Las contraseñas no coinciden';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();
        if (!validateForm()) return;

        try {
            await register({
                fullName: form.fullName,
                floor: form.floor,
                apartment: form.apartment,
                email: form.email,
                password: form.password,
            });
            navigate('/dashboard');
        } catch (err) {
            // Error managed by global state
        }
    };

    const updateField = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) {
            setErrors((prev) => {
                const copy = { ...prev };
                delete copy[field];
                return copy;
            });
        }
    };

    return (
        <div className="login-page">
            <div className="login-page__bg-shapes">
                <div className="login-page__shape login-page__shape--1" />
                <div className="login-page__shape login-page__shape--2" />
            </div>

            <div className="login-page__card animate-scale-in">
                <div className="login-page__header">
                    <img src="/logo-turnolibre.png" alt="Turno Libre Logo" className="login-page__logo-img" />
                    <p className="login-page__subtitle" style={{ marginTop: '1rem' }}>Crear Cuenta Nueva</p>
                </div>

                <div style={{ backgroundColor: '#fff3cd', color: '#856404', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #ffeeba', fontSize: '0.875rem' }}>
                    <strong>⚠️ Atención:</strong> Ingresa tus datos correctamente y verifícalos antes de crear tu cuenta. Una vez guardados, no podrás volver a cambiarlos excepto si pides permiso al administrador del edificio.
                </div>

                <form onSubmit={handleSubmit} className="login-page__form">
                    <Input
                        label="Nombre completo" value={form.fullName}
                        onChange={updateField('fullName')} placeholder="Juan Pérez"
                        error={errors.fullName} required
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                        <Input
                            label="Piso" value={form.floor}
                            onChange={updateField('floor')} placeholder="3"
                            error={errors.floor} required
                        />
                        <Input
                            label="Departamento" value={form.apartment}
                            onChange={updateField('apartment')} placeholder="A"
                            error={errors.apartment} required
                        />
                    </div>

                    <Input
                        label="Correo electrónico" type="email" value={form.email}
                        onChange={updateField('email')} placeholder="tu@email.com"
                        error={errors.email} required
                    />

                    <Input
                        label="Contraseña" type="password" value={form.password}
                        onChange={updateField('password')} placeholder="Mínimo 6 caracteres"
                        error={errors.password} required
                    />

                    <Input
                        label="Confirmar contraseña" type="password" value={form.confirmPassword}
                        onChange={updateField('confirmPassword')} placeholder="Repetir contraseña"
                        error={errors.confirmPassword} required
                    />

                    {error && <p className="login-page__error">{error}</p>}

                    <Button type="submit" fullWidth isLoading={isLoading} size="lg">
                        Crear Cuenta
                    </Button>
                </form>

                <p className="login-page__footer">
                    ¿Ya tenés cuenta?{' '}
                    <Link to="/login">Iniciar sesión</Link>
                </p>
            </div>
        </div>
    );
};

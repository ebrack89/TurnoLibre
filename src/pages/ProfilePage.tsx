/* ==========================================================================
   TurnoLibre — Profile Page (P-09)
   Edit personal data form
   ========================================================================== */

import React, { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { showToast } from '../components/ui/Toast';
import './ProfilePage.css';

export const ProfilePage: React.FC = () => {
    const { user, updateProfile } = useAuthStore();

    const [form, setForm] = useState({
        fullName: user?.fullName || '',
        floor: String(user?.floor || ''),
        apartment: user?.apartment || '',
        email: user?.email || '',
        whatsapp: user?.whatsapp || '',
    });

    const handleSave = () => {
        updateProfile({
            fullName: form.fullName,
            floor: form.floor,
            apartment: form.apartment,
            ...(user?.role === 'admin' ? { whatsapp: form.whatsapp } : {}),
        });
        showToast('success', 'Perfil actualizado correctamente');
    };

    return (
        <div className="profile-page">
            <div className="profile-page__header animate-slide-up">
                <h1 className="profile-page__title">👤 Mi Perfil</h1>
                <p className="profile-page__subtitle">Editá tus datos personales</p>
            </div>

            <Card padding="lg" className="profile-page__card animate-slide-up" style={{ animationDelay: '100ms' }}>
                <div className="profile-page__avatar-section">
                    <div className="profile-page__avatar">
                        {user?.fullName?.charAt(0) || 'U'}
                    </div>
                    <div>
                        <h2 className="profile-page__name">{user?.fullName}</h2>
                        <p className="profile-page__role">
                            {user?.role === 'admin' ? '🔑 Administrador' : '🏠 Residente'}
                        </p>
                    </div>
                </div>

                <div className="profile-page__form">
                    <Input
                        label="Nombre completo"
                        value={form.fullName}
                        onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                    />

                    <div className="profile-page__row">
                        <Input
                            label="Piso"
                            type="number"
                            value={form.floor}
                            onChange={(e) => setForm((p) => ({ ...p, floor: e.target.value }))}
                        />
                        <Input
                            label="Departamento"
                            value={form.apartment}
                            onChange={(e) => setForm((p) => ({ ...p, apartment: e.target.value }))}
                        />
                    </div>

                    <Input
                        label="Correo electrónico"
                        type="email"
                        value={form.email}
                        disabled
                        helperText="El email no se puede cambiar"
                    />

                    {user?.role === 'admin' && (
                        <Input
                            label="Número de WhatsApp (Contacto para soporte)"
                            type="text"
                            placeholder="Ej: +5491100000000"
                            value={form.whatsapp}
                            onChange={(e) => setForm((p) => ({ ...p, whatsapp: e.target.value }))}
                            helperText="Los residentes verán este número en el botón del menú"
                        />
                    )}

                    <Button onClick={handleSave} size="lg">
                        Guardar cambios
                    </Button>
                </div>
            </Card>
        </div>
    );
};

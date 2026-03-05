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
    const { user, updateProfile, requestProfileEdit } = useAuthStore();
    const [isRequesting, setIsRequesting] = useState(false);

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

    const handleRequestEdit = async () => {
        setIsRequesting(true);
        try {
            await requestProfileEdit();
            showToast('success', 'Solicitud enviada al Administrador');
        } catch (error) {
            showToast('error', 'Error al enviar la solicitud');
        } finally {
            setIsRequesting(false);
        }
    };

    // Determine if fields should be locked
    const isLocked = user?.role !== 'admin' && user?.editStatus !== 'granted';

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

                {/* Status Banners */}
                {user?.role !== 'admin' && user?.editStatus === 'none' && (
                    <div style={{ backgroundColor: '#fff3cd', color: '#856404', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #ffeeba' }}>
                        <strong>🔒 Perfil Bloqueado:</strong> Tus datos están protegidos y no pueden modificarse. Para cambiarlos, debes solicitar permiso al administrador del edificio.
                    </div>
                )}

                {user?.role !== 'admin' && user?.editStatus === 'pending' && (
                    <div style={{ backgroundColor: '#cce5ff', color: '#004085', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #b8daff' }}>
                        <strong>⏳ Solicitud Pendiente:</strong> Has solicitado permiso para editar tus datos. Por favor, aguarda a que el administrador apruebe tu solicitud.
                    </div>
                )}

                {user?.role !== 'admin' && user?.editStatus === 'granted' && (
                    <div style={{ backgroundColor: '#d4edda', color: '#155724', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #c3e6cb' }}>
                        <strong>✅ Edición Habilitada:</strong> Ya puedes modificar tus datos. Al presionar "Guardar cambios", tu perfil volverá a bloquearse por seguridad.
                    </div>
                )}

                <div className="profile-page__form">
                    <Input
                        label="Nombre completo"
                        value={form.fullName}
                        onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                        disabled={isLocked}
                    />

                    <div className="profile-page__row">
                        <Input
                            label="Piso"
                            type="number"
                            value={form.floor}
                            onChange={(e) => setForm((p) => ({ ...p, floor: e.target.value }))}
                            disabled={isLocked}
                        />
                        <Input
                            label="Departamento"
                            value={form.apartment}
                            onChange={(e) => setForm((p) => ({ ...p, apartment: e.target.value }))}
                            disabled={isLocked}
                        />
                    </div>

                    <Input
                        label="Correo electrónico"
                        type="email"
                        value={form.email}
                        disabled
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

                    {!isLocked ? (
                        <Button onClick={handleSave} size="lg">
                            Guardar cambios
                        </Button>
                    ) : user?.editStatus === 'none' ? (
                        <Button onClick={handleRequestEdit} size="lg" variant="outline" isLoading={isRequesting}>
                            Solicitar Permiso para Editar
                        </Button>
                    ) : (
                        <Button size="lg" disabled variant="outline">
                            Solicitud Pendiente...
                        </Button>
                    )}
                </div>
            </Card>
        </div>
    );
};

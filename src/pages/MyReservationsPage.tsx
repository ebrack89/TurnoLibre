/* ==========================================================================
   TurnoLibre — My Reservations Page (P-07)
   History with tabs: active, completed, cancelled
   ========================================================================== */

import React, { useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useAuthStore } from '../stores/authStore';
import { useReservationStore } from '../stores/reservationStore';
import { ReservationStatus } from '../lib/database.types';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { showToast } from '../components/ui/Toast';
import './MyReservationsPage.css';

const TABS: { label: string; value: ReservationStatus | 'all' }[] = [
    { label: 'Todas', value: 'all' },
    { label: 'Activas', value: 'active' },
    { label: 'Completadas', value: 'completed' },
    { label: 'Canceladas', value: 'cancelled' },
];

const STATUS_BADGE: Record<ReservationStatus, { variant: 'success' | 'default' | 'danger'; label: string }> = {
    active: { variant: 'success', label: 'Activa' },
    completed: { variant: 'default', label: 'Completada' },
    cancelled: { variant: 'danger', label: 'Cancelada' },
};

export const MyReservationsPage: React.FC = () => {
    const { user } = useAuthStore();
    const { reservations, cancelReservation } = useReservationStore();
    const [activeTab, setActiveTab] = useState<ReservationStatus | 'all'>('all');

    const now = new Date();

    const userReservations = reservations
        .filter((r) => r.userId === user?.id)
        .filter((r) => {
            if (activeTab === 'all') return true;
            if (activeTab === 'active') return r.status === 'active' && new Date(r.endTime) >= now;
            if (activeTab === 'completed') return r.status === 'completed' || (r.status === 'active' && new Date(r.endTime) < now);
            return r.status === activeTab;
        })
        .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

    const handleCancel = async (id: string) => {
        await cancelReservation(id);
        showToast('info', 'Reserva cancelada');
    };

    return (
        <div className="my-res-page">
            <div className="my-res-page__header animate-slide-up">
                <h1 className="my-res-page__title">📅 Mis Reservas</h1>
                <p className="my-res-page__subtitle">Historial y gestión de tus turnos</p>
            </div>

            {/* Tabs */}
            <div className="my-res-page__tabs animate-slide-up" style={{ animationDelay: '100ms' }}>
                {TABS.map((tab) => (
                    <button
                        key={tab.value}
                        className={`my-res-page__tab ${activeTab === tab.value ? 'my-res-page__tab--active' : ''}`}
                        onClick={() => setActiveTab(tab.value)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Reservations list */}
            <div className="my-res-page__list animate-slide-up" style={{ animationDelay: '200ms' }}>
                {userReservations.length === 0 ? (
                    <Card padding="lg" className="my-res-page__empty">
                        <span className="my-res-page__empty-icon">📭</span>
                        <p>No hay reservas {activeTab !== 'all' ? `${STATUS_BADGE[activeTab as ReservationStatus]?.label.toLowerCase()}s` : ''}</p>
                    </Card>
                ) : (
                    userReservations.map((r) => {
                        const statusInfo = STATUS_BADGE[r.status];
                        return (
                            <Card key={r.id} padding="md" className="my-res-page__item">
                                <div className="my-res-page__item-header">
                                    <div className="my-res-page__item-icon">
                                        {r.spaceType === 'pool' ? '🏊‍♀️' : '🔥'}
                                    </div>
                                    <div className="my-res-page__item-info">
                                        <h3 className="my-res-page__item-space">
                                            {r.spaceType === 'pool' ? 'Piscina' : 'Quincho'}
                                        </h3>
                                        <p className="my-res-page__item-date">
                                            {format(new Date(r.startTime), "EEEE d 'de' MMMM", { locale: es })}
                                        </p>
                                        <p className="my-res-page__item-time">
                                            {format(new Date(r.startTime), 'HH:mm')} — {format(new Date(r.endTime), 'HH:mm')}
                                        </p>
                                    </div>
                                    <Badge variant={r.status === 'active' && new Date(r.endTime) < now ? 'default' : statusInfo.variant}>
                                        {r.status === 'active'
                                            ? (new Date(r.endTime) < now ? 'Completada' : (r.checkinAt ? 'Ocupado' : 'Disponible'))
                                            : statusInfo.label}
                                    </Badge>
                                </div>

                                {/* Only allow cancellation if active AND hasn't passed yet */}
                                {r.status === 'active' && new Date(r.endTime) >= now && (
                                    <div className="my-res-page__item-actions">
                                        <Button size="sm" variant="danger" onClick={() => handleCancel(r.id)}>
                                            Cancelar
                                        </Button>
                                    </div>
                                )}
                            </Card>
                        );
                    })
                )}
            </div>
        </div>
    );
};

/* ==========================================================================
   TurnoLibre — Dashboard Page (P-03)
   Inspired by the mockup: welcome header, stat cards, calendar widget
   ========================================================================== */

import React from 'react';
import { Link } from 'react-router-dom';
import { format, isSameDay, addDays, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { useAuthStore } from '../stores/authStore';
import { useReservationStore } from '../stores/reservationStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import './DashboardPage.css';

export const DashboardPage: React.FC = () => {
    const { user } = useAuthStore();
    const { reservations } = useReservationStore();

    const isAdmin = user?.role === 'admin';

    const visibleReservations = isAdmin ? reservations : reservations.filter((r) => r.userId === user?.id);
    const now = new Date();

    // Solo mostramos como activas aquellas reservas 'active' cuya fecha/hora de fin AÚN NO PASÓ.
    const activeReservations = visibleReservations.filter((r) => r.status === 'active' && new Date(r.endTime) >= now);
    const poolReservations = activeReservations.filter((r) => r.spaceType === 'pool');
    const quinchoReservations = activeReservations.filter((r) => r.spaceType === 'quincho');

    const today = startOfDay(now);

    // Generate mini calendar (next 28 days / 4 weeks)
    const weekDays = Array.from({ length: 28 }, (_, i) => addDays(today, i));

    // Check if a day has reservations
    const dayHasReservation = (date: Date) => {
        return activeReservations.some((r) => isSameDay(new Date(r.startTime), date));
    };

    const getGreeting = () => {
        const hour = now.getHours();
        if (hour < 12) return 'Buenos días';
        if (hour < 18) return 'Buenas tardes';
        return 'Buenas noches';
    };

    return (
        <div className="dashboard">
            {/* Welcome header */}
            <div className="dashboard__header animate-slide-up">
                <div>
                    <h1 className="dashboard__welcome">
                        {getGreeting()}, <span className="dashboard__name">{user?.fullName?.split(' ')[0]}</span>
                    </h1>
                    <p className="dashboard__date">
                        {format(now, "EEEE d 'de' MMMM, yyyy", { locale: es })}
                    </p>
                </div>
            </div>

            {/* Stat cards row */}
            <div className="dashboard__stats animate-slide-up" style={{ animationDelay: '100ms' }}>
                <Card variant="warm" padding="md" className="dashboard__stat-card">
                    <div className="dashboard__stat-value">{activeReservations.length}</div>
                    <div className="dashboard__stat-label">Reservas Activas</div>
                </Card>
                <Card padding="md" className="dashboard__stat-card">
                    <div className="dashboard__stat-value">{poolReservations.length}</div>
                    <div className="dashboard__stat-label">Turnos Piscina</div>
                </Card>
                <Card padding="md" className="dashboard__stat-card">
                    <div className="dashboard__stat-value">{quinchoReservations.length}</div>
                    <div className="dashboard__stat-label">Turnos Quincho</div>
                </Card>
            </div>

            {/* Main grid: Quick access + Calendar + Active reservations */}
            <div className="dashboard__grid">
                {/* Quick access cards */}
                <div className="dashboard__quick-access animate-slide-up" style={{ animationDelay: '200ms' }}>
                    <Card variant="warm" hoverable className="dashboard__space-card" onClick={() => { }}>
                        {isAdmin ? (
                            <Link to="/piscina" className="dashboard__space-link">
                                <div className="dashboard__space-icon">🏊‍♀️</div>
                                <div>
                                    <h3 className="dashboard__space-title">Piscina</h3>
                                    <p className="dashboard__space-desc">Visualizar grilla mensual</p>
                                </div>
                            </Link>
                        ) : (
                            <Link to="/piscina" className="dashboard__space-link">
                                <div className="dashboard__space-icon">🏊‍♀️</div>
                                <div>
                                    <h3 className="dashboard__space-title">Piscina</h3>
                                    <p className="dashboard__space-desc">Reservar turno de 90 minutos</p>
                                </div>
                                <svg className="dashboard__space-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                            </Link>
                        )}
                    </Card>

                    <Card variant="warm" hoverable className="dashboard__space-card" onClick={() => { }}>
                        {isAdmin ? (
                            <Link to="/quincho" className="dashboard__space-link">
                                <div className="dashboard__space-icon">🔥</div>
                                <div>
                                    <h3 className="dashboard__space-title">Quincho</h3>
                                    <p className="dashboard__space-desc">Visualizar grilla mensual</p>
                                </div>
                            </Link>
                        ) : (
                            <Link to="/quincho" className="dashboard__space-link">
                                <div className="dashboard__space-icon">🔥</div>
                                <div>
                                    <h3 className="dashboard__space-title">Quincho</h3>
                                    <p className="dashboard__space-desc">Reservar franjas horarias</p>
                                </div>
                                <svg className="dashboard__space-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                            </Link>
                        )}
                    </Card>
                </div>

                {/* Mini calendar */}
                <Card padding="md" className="dashboard__calendar animate-slide-up" style={{ animationDelay: '250ms' }}>
                    <h3 className="dashboard__section-title">Calendario</h3>
                    <p className="dashboard__calendar-month">
                        {format(now, 'MMMM yyyy', { locale: es })}
                    </p>
                    <div className="dashboard__calendar-grid">
                        {weekDays.map((day) => (
                            <div
                                key={day.toISOString()}
                                className={`dashboard__calendar-day ${isSameDay(day, now) ? 'dashboard__calendar-day--today' : ''} ${dayHasReservation(day) ? 'dashboard__calendar-day--has-res' : ''}`}
                            >
                                <span className="dashboard__calendar-dayname">
                                    {format(day, 'EEE', { locale: es })}
                                </span>
                                <span className="dashboard__calendar-daynum">
                                    {format(day, 'd')}
                                </span>
                                {dayHasReservation(day) && <span className="dashboard__calendar-dot" />}
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Active reservations list */}
                <Card padding="md" className="dashboard__active-list animate-slide-up" style={{ animationDelay: '300ms' }}>
                    <div className="dashboard__section-header">
                        <h3 className="dashboard__section-title">Reservas Activas</h3>
                        <Badge variant="primary">{activeReservations.length}</Badge>
                    </div>

                    {activeReservations.length === 0 ? (
                        <div className="dashboard__empty">
                            <p>{isAdmin ? 'No hay reservas activas en el sistema' : 'No tenés reservas activas'}</p>
                            {!isAdmin && (
                                <Button variant="outline" size="sm">
                                    <Link to="/piscina">Reservar ahora</Link>
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="dashboard__reservations-list">
                            {activeReservations.map((r) => (
                                <div key={r.id} className="dashboard__reservation-item">
                                    <div className="dashboard__reservation-icon">
                                        {r.spaceType === 'pool' ? '🏊‍♀️' : '🔥'}
                                    </div>
                                    <div className="dashboard__reservation-info">
                                        <span className="dashboard__reservation-space">
                                            {r.spaceType === 'pool' ? 'Piscina' : 'Quincho'}
                                        </span>
                                        <span className="dashboard__reservation-time">
                                            {format(new Date(r.startTime), "d MMM, HH:mm", { locale: es })} - {format(new Date(r.endTime), 'HH:mm')}
                                        </span>
                                    </div>
                                    <Badge variant={r.checkinAt ? 'danger' : 'success'} size="sm">
                                        {r.checkinAt ? 'Ocupado' : 'Disponible'}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

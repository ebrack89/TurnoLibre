/* ==========================================================================
   TurnoLibre — Quincho Reservation Page (P-05)
   Monthly calendar + slot selector by day
   ========================================================================== */

import React, { useState, useMemo } from 'react';
import {
    format,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    isSameDay,
    isBefore,
    startOfDay,
    getDay,
    addMonths,
    subMonths,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { useAuthStore } from '../stores/authStore';
import { useReservationStore } from '../stores/reservationStore';
import {
    getQuinchoDayAvailability,
    getQuinchoSlotDateRange,
    isQuinchoSlotPast,
    hasActiveQuinchoReservation,
} from '../services/quinchoService';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { showToast } from '../components/ui/Toast';
import './QuinchoReservationPage.css';

export const QuinchoReservationPage: React.FC = () => {
    const { user, updateProfile } = useAuthStore();
    const { reservations, createReservation, isLoading } = useReservationStore();
    const isAdmin = user?.role === 'admin';

    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedSlotData, setSelectedSlotData] = useState<{ start: Date; end: Date; label: string } | null>(null);

    const [checkinForm, setCheckinForm] = useState({
        fullName: user?.fullName || '',
        floor: String(user?.floor || ''),
        apartment: user?.apartment || '',
        whatsapp: user?.whatsapp || '',
    });

    const quinchoReservations = reservations.filter((r) => r.spaceType === 'quincho');
    const userHasActive = user ? hasActiveQuinchoReservation(user.id, reservations) : false;

    // Calendar days
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Pad beginning with empty slots
    const startPadding = getDay(monthStart);
    const paddedDays = [...Array(startPadding).fill(null), ...calendarDays];

    // Selected date availability
    const dayAvailability = useMemo(() => {
        if (!selectedDate) return null;
        return getQuinchoDayAvailability(selectedDate, quinchoReservations);
    }, [selectedDate, quinchoReservations]);

    const handleSelectSlot = (start: Date, end: Date, label: string) => {
        setSelectedSlotData({ start, end, label });
        setCheckinForm({
            fullName: user?.fullName || '',
            floor: String(user?.floor || ''),
            apartment: user?.apartment || '',
            whatsapp: user?.whatsapp || '',
        });
        setShowModal(true);
    };

    const handleConfirmReservation = async () => {
        if (!selectedSlotData) return;

        if (!checkinForm.whatsapp) {
            showToast('error', 'El número de WhatsApp es obligatorio para recibir el recordatorio.');
            return;
        }

        // Update profile if WhatsApp changed or was empty
        if (user && checkinForm.whatsapp !== user.whatsapp) {
            await updateProfile({ whatsapp: checkinForm.whatsapp });
        }

        await createReservation({
            spaceType: 'quincho',
            startTime: selectedSlotData.start.toISOString(),
            endTime: selectedSlotData.end.toISOString(),
            userName: checkinForm.fullName,
            userFloor: checkinForm.floor,
            userApartment: checkinForm.apartment,
        });

        setShowModal(false);
        showToast('success', '¡Quincho reservado exitosamente!');
    };

    const today = startOfDay(new Date());

    return (
        <div className="quincho-page">
            <div className="quincho-page__header animate-slide-up">
                <div>
                    <h1 className="quincho-page__title">🔥 Quincho</h1>
                    <p className="quincho-page__subtitle">
                        {isAdmin ? 'Modo de visualización administrador' : 'Seleccioná una fecha y franja horaria'}
                    </p>
                </div>
                {userHasActive && !isAdmin && (
                    <Badge variant="warning">Ya tenés una reserva activa</Badge>
                )}
            </div>

            <div className="quincho-page__content">
                {/* Calendar */}

                {/* Calendar */}
                <Card padding="md" className="quincho-page__calendar animate-slide-up" style={{ animationDelay: '100ms' }}>
                    <div className="quincho-page__cal-header">
                        {isAdmin ? (
                            <button className="quincho-page__cal-nav" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
                            </button>
                        ) : (
                            <div style={{ width: '36px' }} />
                        )}
                        <h3 className="quincho-page__cal-month">
                            {format(currentMonth, 'MMMM yyyy', { locale: es })}
                        </h3>
                        {isAdmin ? (
                            <button className="quincho-page__cal-nav" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                            </button>
                        ) : (
                            <div style={{ width: '36px' }} />
                        )}
                    </div>

                    <div className="quincho-page__cal-weekdays">
                        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((d) => (
                            <div key={d} className="quincho-page__cal-weekday">{d}</div>
                        ))}
                    </div>

                    <div className="quincho-page__cal-grid">
                        {paddedDays.map((day, i) => {
                            if (!day) return <div key={`pad-${i}`} className="quincho-page__cal-empty" />;
                            const isPast = isBefore(day, today) && !isAdmin; // Admins pueden seleccionar días pasados para ver su historial
                            const isSelected = selectedDate && isSameDay(day, selectedDate);
                            const isToday = isSameDay(day, today);
                            const dayHasReservation = quinchoReservations.some(r => r.status === 'active' && isSameDay(new Date(r.startTime), day));

                            return (
                                <button
                                    key={day.toISOString()}
                                    className={`quincho-page__cal-day ${isSelected ? 'quincho-page__cal-day--selected' : ''} ${isToday ? 'quincho-page__cal-day--today' : ''} ${isPast ? 'quincho-page__cal-day--past' : ''} ${dayHasReservation && !isSelected ? 'quincho-page__cal-day--reserved' : ''}`}
                                    disabled={isPast}
                                    onClick={() => setSelectedDate(day)}
                                >
                                    {format(day, 'd')}
                                    {dayHasReservation && <span className="quincho-page__cal-dot" />}
                                </button>
                            );
                        })}
                    </div>
                </Card>

                {/* Slot selector */}
                <Card padding="md" className="quincho-page__slots animate-slide-up" style={{ animationDelay: '200ms' }}>
                    {!selectedDate ? (
                        <div className="quincho-page__slots-empty">
                            <span className="quincho-page__slots-empty-icon">📅</span>
                            <p>Seleccioná una fecha en el calendario</p>
                        </div>
                    ) : (
                        <>
                            <h3 className="quincho-page__slots-title">
                                Franjas disponibles — {format(selectedDate, "d 'de' MMMM", { locale: es })}
                            </h3>
                            <div className="quincho-page__slots-list">
                                {dayAvailability?.slots.map(({ slot, isOccupied, reservation }) => {
                                    const { start, end } = getQuinchoSlotDateRange(selectedDate, slot);
                                    const isPast = isQuinchoSlotPast(selectedDate, slot);
                                    const canReserve = !isOccupied && !isPast && !userHasActive;
                                    const isMyReservation = reservation?.userId === user?.id;

                                    return (
                                        <div
                                            key={slot.id}
                                            className={`quincho-page__slot ${isOccupied ? 'quincho-page__slot--occupied' : ''} ${canReserve ? 'quincho-page__slot--available' : ''}`}
                                        >
                                            <div className="quincho-page__slot-info">
                                                <span className="quincho-page__slot-label">{slot.label}</span>
                                                <span className="quincho-page__slot-time">
                                                    {format(start, 'HH:mm')} → {format(end, 'HH:mm')}
                                                    {slot.crossesMidnight && ' (+1 día)'}
                                                </span>
                                            </div>
                                            <div className="quincho-page__slot-action">
                                                {isOccupied ? (
                                                    isMyReservation ? (
                                                        <Badge variant="primary" size="sm">Reservado</Badge>
                                                    ) : (
                                                        <Badge variant="danger" size="sm">Ocupado</Badge>
                                                    )
                                                ) : isPast ? (
                                                    <Badge variant="default" size="sm">Pasado</Badge>
                                                ) : userHasActive && !isAdmin ? (
                                                    <Badge variant="warning" size="sm">Límite alcanzado</Badge>
                                                ) : !isAdmin ? (
                                                    <Button size="sm" onClick={() => handleSelectSlot(start, end, slot.label)}>
                                                        Reservar
                                                    </Button>
                                                ) : null}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </Card>
            </div>

            {/* Confirmation modal */}
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Confirmar Reserva — Quincho" size="sm">
                {selectedSlotData && (
                    <div className="quincho-page__confirm">
                        <div className="quincho-page__confirm-summary">
                            <p><strong>Franja:</strong> {selectedSlotData.label}</p>
                            <p><strong>Desde:</strong> {format(selectedSlotData.start, "d MMM yyyy, HH:mm", { locale: es })}</p>
                            <p><strong>Hasta:</strong> {format(selectedSlotData.end, "d MMM yyyy, HH:mm", { locale: es })}</p>
                        </div>

                        <div style={{
                            backgroundColor: 'var(--color-primary-50)',
                            border: '1px solid var(--color-primary-200)',
                            color: 'var(--color-primary-700)',
                            padding: 'var(--space-3)',
                            borderRadius: 'var(--radius-md)',
                            fontSize: 'var(--font-size-sm)',
                            textAlign: 'center',
                            fontWeight: 'var(--font-weight-medium)'
                        }}>
                            Si no vas a asistir, recordá cancelar la reserva desde la solapa "Mis Reservas" para que otro vecino pueda usar el turno.
                        </div>

                        <div className="quincho-page__confirm-form">
                            <Input label="Nombre completo" value={checkinForm.fullName}
                                onChange={(e) => setCheckinForm((p) => ({ ...p, fullName: e.target.value }))}
                            />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                <Input label="Piso" value={checkinForm.floor}
                                    onChange={(e) => setCheckinForm((p) => ({ ...p, floor: e.target.value }))}
                                />
                                <Input label="Depto" value={checkinForm.apartment}
                                    onChange={(e) => setCheckinForm((p) => ({ ...p, apartment: e.target.value }))}
                                />
                            </div>
                            <Input
                                label="WhatsApp (Obligatorio)"
                                placeholder="381XXXXXXX o +549XXXXXXXX"
                                value={checkinForm.whatsapp}
                                onChange={(e) => setCheckinForm((p) => ({ ...p, whatsapp: e.target.value }))}
                                disabled={isLoading}
                                helperText="Podés ponerlo con o sin el +549. Lo usaremos para el recordatorio."
                            />
                        </div>

                        <Button fullWidth isLoading={isLoading} onClick={handleConfirmReservation} size="lg">
                            Confirmar Reserva
                        </Button>
                    </div>
                )}
            </Modal>
        </div>
    );
};

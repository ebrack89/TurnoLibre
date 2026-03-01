/* ==========================================================================
   TurnoLibre — Pool Reservation Page (P-04)
   Weekly calendar grid with time slots and 90-minute rule
   ========================================================================== */

import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useAuthStore } from '../stores/authStore';
import { useReservationStore } from '../stores/reservationStore';
import { generatePoolTimeSlots, formatPoolSlotTime } from '../services/poolService';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { showToast } from '../components/ui/Toast';
import './PoolReservationPage.css';

export const PoolReservationPage: React.FC = () => {
    const { user } = useAuthStore();
    const { reservations, createReservation, isLoading } = useReservationStore();
    const isAdmin = user?.role === 'admin';

    const [selectedDate] = useState(new Date());
    const [showModal, setShowModal] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState<{ start: Date; end: Date } | null>(null);

    const [checkinForm, setCheckinForm] = useState({
        fullName: user?.fullName || '',
        floor: String(user?.floor || ''),
        apartment: user?.apartment || '',
    });

    const poolReservations = reservations.filter((r) => r.spaceType === 'pool');
    const timeSlots = useMemo(
        () => generatePoolTimeSlots(selectedDate, poolReservations),
        [selectedDate, poolReservations]
    );

    const handleReserve = (start: Date, end: Date) => {
        setSelectedSlot({ start, end });
        setCheckinForm({
            fullName: user?.fullName || '',
            floor: String(user?.floor || ''),
            apartment: user?.apartment || '',
        });
        setShowModal(true);
    };

    const handleConfirmReservation = async () => {
        if (!selectedSlot) return;

        await createReservation({
            spaceType: 'pool',
            startTime: selectedSlot.start.toISOString(),
            endTime: selectedSlot.end.toISOString(),
            userName: checkinForm.fullName,
            userFloor: checkinForm.floor,
            userApartment: checkinForm.apartment,
        });

        setShowModal(false);
        showToast('success', '¡Turno de piscina reservado!');
    };

    return (
        <div className="pool-page">
            <div className="pool-page__header animate-slide-up">
                <div>
                    <h1 className="pool-page__title">🏊‍♀️ Piscina</h1>
                    <p className="pool-page__subtitle">
                        {isAdmin ? 'Modo de visualización administrador' : 'Reservá tu turno de 90 minutos'}
                    </p>
                </div>
                {!isAdmin && <Badge variant="info">Regla: 90 min de anticipación</Badge>}
            </div>



            {/* Time slots grid */}
            <Card padding="md" className="pool-page__grid animate-slide-up" style={{ animationDelay: '200ms' }}>
                <h3 className="pool-page__grid-title">
                    Turnos — {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
                </h3>
                <div className="pool-page__slots">
                    {timeSlots.map((slot) => (
                        <div
                            key={slot.id}
                            className={`pool-page__slot ${slot.isOccupied ? 'pool-page__slot--occupied' : ''} ${slot.isAvailable ? 'pool-page__slot--available' : ''} ${!slot.isOccupied && !slot.isAvailable ? 'pool-page__slot--disabled' : ''}`}
                        >
                            <div className="pool-page__slot-time">{formatPoolSlotTime(slot)}</div>
                            <div className="pool-page__slot-status">
                                {slot.isOccupied ? (
                                    <>
                                        {slot.reservation?.userId === user?.id ? (
                                            <Badge variant="primary" size="sm">Reservado</Badge>
                                        ) : (
                                            <Badge variant="danger" size="sm">Ocupado</Badge>
                                        )}
                                        {slot.reservation && (
                                            <span className="pool-page__slot-user">{slot.reservation.userName}</span>
                                        )}
                                    </>
                                ) : slot.isAvailable ? (
                                    <Badge variant="success" size="sm">Disponible</Badge>
                                ) : (
                                    <Badge variant="default" size="sm">No disponible</Badge>
                                )}
                            </div>
                            <div className="pool-page__slot-action">
                                {slot.isAvailable && !isAdmin && (
                                    <Button
                                        size="sm"
                                        onClick={() => handleReserve(slot.startTime, slot.endTime)}
                                    >
                                        Reservar
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Reservation confirmation modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Confirmar Reserva — Piscina"
                size="sm"
            >
                {selectedSlot && (
                    <div className="pool-page__confirm">
                        <div className="pool-page__confirm-summary">
                            <p><strong>Horario:</strong> {format(selectedSlot.start, 'HH:mm')} - {format(selectedSlot.end, 'HH:mm')}</p>
                            <p><strong>Fecha:</strong> {format(selectedSlot.start, "d 'de' MMMM, yyyy", { locale: es })}</p>
                        </div>

                        <div className="pool-page__confirm-form">
                            <Input
                                label="Nombre completo" value={checkinForm.fullName}
                                onChange={(e) => setCheckinForm((p) => ({ ...p, fullName: e.target.value }))}
                            />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                <Input
                                    label="Piso" value={checkinForm.floor}
                                    onChange={(e) => setCheckinForm((p) => ({ ...p, floor: e.target.value }))}
                                />
                                <Input
                                    label="Depto" value={checkinForm.apartment}
                                    onChange={(e) => setCheckinForm((p) => ({ ...p, apartment: e.target.value }))}
                                />
                            </div>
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

                        <Button fullWidth isLoading={isLoading} onClick={handleConfirmReservation} size="lg">
                            Confirmar Reserva
                        </Button>
                    </div>
                )}
            </Modal>
        </div>
    );
};

/* ==========================================================================
   TurnoLibre — Quincho Service
   Business logic for quincho reservations (RF-020, RF-021)
   ========================================================================== */

import {
    addDays,
    setHours,
    setMinutes,
    startOfDay,
    getDay,
    format,
    isBefore,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { QuinchoSlot, QuinchoDayAvailability, Reservation } from '../lib/database.types';
import { QUINCHO_SLOTS } from '../lib/mockData';

/**
 * Returns the available quincho slots for a given date
 * based on the day of week (RF-020)
 */
export function getQuinchoSlotsForDate(date: Date): QuinchoSlot[] {
    const dayOfWeek = getDay(date); // 0=Sunday, 6=Saturday
    return QUINCHO_SLOTS.filter((slot) => slot.dayOfWeek.includes(dayOfWeek));
}

/**
 * Gets the quincho availability for a specific date,
 * cross-referencing with existing reservations (RF-021)
 */
export function getQuinchoDayAvailability(
    date: Date,
    reservations: Reservation[]
): QuinchoDayAvailability {
    const slotsForDay = getQuinchoSlotsForDate(date);
    const dayStart = startOfDay(date);

    return {
        date,
        slots: slotsForDay.map((slot) => {
            const [startH, startM] = slot.startHour.split(':').map(Number);
            const slotStart = setMinutes(setHours(dayStart, startH), startM);

            // Check if this slot has an active reservation
            const matchingReservation = reservations.find(
                (r) =>
                    r.spaceType === 'quincho' &&
                    r.status === 'active' &&
                    new Date(r.startTime).getTime() === slotStart.getTime()
            );

            return {
                slot,
                isOccupied: !!matchingReservation,
                reservation: matchingReservation || null,
            };
        }),
    };
}

/**
 * Calculates the actual start and end Date objects for a quincho slot on a given date
 */
export function getQuinchoSlotDateRange(
    date: Date,
    slot: QuinchoSlot
): { start: Date; end: Date } {
    const dayStart = startOfDay(date);
    const [startH, startM] = slot.startHour.split(':').map(Number);
    const [endH, endM] = slot.endHour.split(':').map(Number);

    const start = setMinutes(setHours(dayStart, startH), startM);
    let end = setMinutes(setHours(dayStart, endH), endM);

    if (slot.crossesMidnight) {
        end = addDays(end, 1);
    }

    return { start, end };
}

/**
 * Check if a quincho slot is in the past
 */
export function isQuinchoSlotPast(date: Date, slot: QuinchoSlot): boolean {
    const { end } = getQuinchoSlotDateRange(date, slot);
    return isBefore(end, new Date());
}

/**
 * Check if user already has an active quincho reservation (RF-021: max 1 active)
 */
export function hasActiveQuinchoReservation(
    userId: string,
    reservations: Reservation[]
): boolean {
    return reservations.some(
        (r) => r.userId === userId && r.spaceType === 'quincho' && r.status === 'active'
    );
}

/**
 * Format helpers for display
 */
export function formatQuinchoDate(date: Date): string {
    return format(date, "EEEE d 'de' MMMM yyyy", { locale: es });
}

export function formatQuinchoSlotLabel(slot: QuinchoSlot): string {
    return slot.label;
}

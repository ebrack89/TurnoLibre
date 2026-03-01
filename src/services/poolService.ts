/* ==========================================================================
   TurnoLibre — Pool Service
   Business logic for pool reservations (RF-010, RF-011, RF-012, RF-013)
   ========================================================================== */

import {
    addDays,
    addHours,
    setHours,
    setMinutes,
    startOfDay,
    differenceInMinutes,
    isBefore,
    isAfter,
    format,
    isSameMonth,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { PoolTimeSlot, Reservation } from '../lib/database.types';
import { POOL_FIRST_SLOT_HOUR, POOL_LAST_SLOT_HOUR, POOL_SLOT_DURATION_MINUTES } from '../lib/mockData';

const ANTICIPATION_MINUTES = 90;

/**
 * Generates time slots for a given date.
 * Each slot is 1 hour: 08:00-09:00, 09:00-10:00, ... 19:00-20:00
 */
export function generatePoolTimeSlots(
    date: Date,
    reservations: Reservation[]
): PoolTimeSlot[] {
    const dayStart = startOfDay(date);
    const slots: PoolTimeSlot[] = [];

    const endBoundary = setMinutes(setHours(dayStart, POOL_LAST_SLOT_HOUR), 0);
    let currentStartTime = setMinutes(setHours(dayStart, POOL_FIRST_SLOT_HOUR), 0);

    while (currentStartTime < endBoundary) {
        let endTime = new Date(currentStartTime.getTime() + POOL_SLOT_DURATION_MINUTES * 60000);

        // Si el turno sobrepasa el límite horario (ej. medianoche), lo truncamos
        if (endTime > endBoundary) {
            endTime = endBoundary;
        }

        const matchingReservation = reservations.find(
            (r) =>
                r.spaceType === 'pool' &&
                r.status === 'active' &&
                new Date(r.startTime).getTime() === currentStartTime.getTime()
        );

        const isOccupied = !!matchingReservation;
        const isAvailable = calculatePoolSlotAvailability(currentStartTime, endTime, isOccupied, reservations);

        slots.push({
            id: `pool-${format(date, 'yyyy-MM-dd')}-${format(currentStartTime, 'HH-mm')}`,
            startTime: currentStartTime,
            endTime,
            isOccupied,
            isAvailable,
            reservation: matchingReservation || null,
        });

        currentStartTime = endTime;
    }

    return slots;
}

/**
 * Implements the 90-minute anticipation rule (RF-011):
 * - Available slot: Can reserve if <= 90 min before start
 * - Occupied slot next: Can reserve next available if <= 90 min before current ends
 */
function calculatePoolSlotAvailability(
    slotStart: Date,
    slotEnd: Date,
    isOccupied: boolean,
    reservations: Reservation[]
): boolean {
    const now = new Date();

    // Past slots can't be reserved
    if (isAfter(now, slotEnd)) {
        return false;
    }

    // If occupied, not available
    if (isOccupied) {
        return false;
    }

    // Case A: Rule for current or upcoming slot
    // If the slot hasn't ended and isn't occupied, we check the 90-min rule
    // for future slots, OR we allow it if it's the CURRENT slot.
    const minutesUntilStart = differenceInMinutes(slotStart, now);

    // If it's the current slot (now is between start and end)
    if (isAfter(now, slotStart) && isBefore(now, slotEnd)) {
        return true;
    }

    // If it's a future slot, apply the 90-minute anticipation rule
    if (minutesUntilStart <= ANTICIPATION_MINUTES && minutesUntilStart >= 0) {
        return true;
    }

    // Also check Case B: if the previous slot is occupied,
    // and we're <= 90 min before that occupied slot ends
    const previousSlotStart = new Date(slotStart.getTime() - POOL_SLOT_DURATION_MINUTES * 60000);
    const previousReservation = reservations.find(
        (r) =>
            r.spaceType === 'pool' &&
            r.status === 'active' &&
            new Date(r.startTime).getTime() === previousSlotStart.getTime()
    );

    if (previousReservation) {
        const prevEnd = new Date(previousReservation.endTime);
        const minutesUntilPrevEnds = differenceInMinutes(prevEnd, now);
        if (minutesUntilPrevEnds <= ANTICIPATION_MINUTES && minutesUntilPrevEnds >= 0) {
            return true;
        }
    }

    return false;
}

/**
 * Generates the 7-day range for pool visualization (RF-010)
 */
export function getPoolWeekDates(startDate: Date = new Date()): Date[] {
    const days: Date[] = [];
    const start = startOfDay(startDate);
    for (let i = 0; i < 7; i++) {
        const nextDay = addDays(start, i);
        // Sólo permitir días que estén dentro del mismo mes que el día actual
        if (isSameMonth(nextDay, start)) {
            days.push(nextDay);
        }
    }
    return days;
}

/**
 * Format a pool time slot for display
 */
export function formatPoolSlotTime(slot: PoolTimeSlot): string {
    return `${format(slot.startTime, 'HH:mm')} - ${format(slot.endTime, 'HH:mm')}`;
}

export function formatPoolDayHeader(date: Date): string {
    return format(date, "EEEE d 'de' MMMM", { locale: es });
}

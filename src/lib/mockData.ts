/* ==========================================================================
   TurnoLibre — Mock Data
   Datos de ejemplo para desarrollo sin Supabase
   ========================================================================== */

import { Profile, Reservation, QuinchoSlot } from './database.types';
import { addDays, addHours, setHours, setMinutes, startOfDay, format } from 'date-fns';

const today = startOfDay(new Date());

/* ---------- Usuarios de ejemplo ---------- */
export const MOCK_USERS: Profile[] = [
    {
        id: 'admin-001',
        fullName: 'Administrador',
        floor: 'PB',
        apartment: 'PB',
        email: 'laspiedras297@gmail.com',
        role: 'admin',
        editStatus: 'none',
        createdAt: '2025-11-01T08:00:00Z',
    },
];

export const CURRENT_USER: Profile = MOCK_USERS[0];

/* ---------- Franjas de Quincho (RF-020) ---------- */
export const QUINCHO_SLOTS: QuinchoSlot[] = [
    {
        id: 1,
        dayOfWeek: [0, 1, 2, 3, 4, 5, 6],
        startHour: '10:00',
        endHour: '18:00',
        crossesMidnight: false,
        label: 'Diurno (10:00 - 18:00)',
    },
    {
        id: 2,
        dayOfWeek: [0, 1, 2, 3, 4],
        startHour: '19:00',
        endHour: '01:00',
        crossesMidnight: true,
        label: 'Nocturno (19:00 - 01:00)',
    },
    {
        id: 3,
        dayOfWeek: [5],
        startHour: '19:00',
        endHour: '02:00',
        crossesMidnight: true,
        label: 'Nocturno Viernes (19:00 - 02:00)',
    },
    {
        id: 4,
        dayOfWeek: [6],
        startHour: '19:00',
        endHour: '04:00',
        crossesMidnight: true,
        label: 'Nocturno Sábado (19:00 - 04:00)',
    },
];

/* ---------- Reservas de ejemplo ---------- */
function createDate(dayOffset: number, hour: number, minute: number = 0): string {
    const d = addDays(today, dayOffset);
    return setMinutes(setHours(d, hour), minute).toISOString();
}

export const MOCK_RESERVATIONS: Reservation[] = [];

/* ---------- Pool slot generation ---------- */
export const POOL_SLOT_DURATION_MINUTES = 90;
export const POOL_FIRST_SLOT_HOUR = 8;
export const POOL_LAST_SLOT_HOUR = 24;

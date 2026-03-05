/* ==========================================================================
   TurnoLibre — Database Types
   Matches the schema from SRAS_ReservaTurnos_v1.0
   ========================================================================== */

export type UserRole = 'resident' | 'admin';
export type SpaceType = 'pool' | 'quincho';
export type ReservationStatus = 'active' | 'completed' | 'cancelled';

export type EditRequestStatus = 'none' | 'pending' | 'granted';

export interface Profile {
    id: string;
    fullName: string;
    floor: string;
    apartment: string;
    email: string;
    role: UserRole;
    whatsapp?: string;
    editStatus: EditRequestStatus;
    createdAt: string;
}

export interface Reservation {
    id: string;
    userId: string;
    spaceType: SpaceType;
    startTime: string;
    endTime: string;
    status: ReservationStatus;
    checkinAt: string | null;
    notifiedExit: boolean;
    createdAt: string;
    /* Denormalized for display */
    userName?: string;
    userFloor?: string;
    userApartment?: string;
}

export interface QuinchoSlot {
    id: number;
    dayOfWeek: number[];
    startHour: string;
    endHour: string;
    crossesMidnight: boolean;
    label: string;
}

/** Represents a time slot in the pool calendar grid */
export interface PoolTimeSlot {
    id: string;
    startTime: Date;
    endTime: Date;
    isOccupied: boolean;
    isAvailable: boolean;
    reservation: Reservation | null;
}

/** Represents a day with its available quincho slots */
export interface QuinchoDayAvailability {
    date: Date;
    slots: Array<{
        slot: QuinchoSlot;
        isOccupied: boolean;
        reservation: Reservation | null;
    }>;
}

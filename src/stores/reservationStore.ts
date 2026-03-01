/* ==========================================================================
   TurnoLibre — Reservation Store (Zustand)
   Manages reservation state with Supabase
   ========================================================================== */

import { create } from 'zustand';
import { Reservation, SpaceType, ReservationStatus } from '../lib/database.types';
import { supabase } from '../lib/supabaseClient';
import { useAuthStore } from './authStore';

interface ReservationState {
    reservations: Reservation[];
    isLoading: boolean;
    error: string | null;

    fetchReservations: () => Promise<void>;
    createReservation: (data: {
        spaceType: SpaceType;
        startTime: string;
        endTime: string;
        userName: string;
        userFloor: string;
        userApartment: string;
    }) => Promise<Reservation>;
    cancelReservation: (id: string) => Promise<void>;
    checkIn: (id: string) => Promise<void>;

    getActiveReservations: () => Reservation[];
    getUserReservations: (userId: string) => Reservation[];
    getReservationsBySpace: (spaceType: SpaceType) => Reservation[];
    getReservationsByStatus: (status: ReservationStatus) => Reservation[];
}

export const useReservationStore = create<ReservationState>((set, get) => ({
    reservations: [],
    isLoading: false,
    error: null,

    fetchReservations: async () => {
        set({ isLoading: true, error: null });
        try {
            const { data, error } = await supabase
                .from('reservations')
                .select('*, profiles(full_name, floor, apartment)')
                .order('start_time', { ascending: false });

            if (error) throw error;

            // Map from snake_case database schema to camelCase frontend schema
            const mappedReservations: Reservation[] = (data || []).map((row: any) => ({
                id: row.id,
                userId: row.user_id,
                spaceType: row.space_type as SpaceType,
                startTime: row.start_time,
                endTime: row.end_time,
                status: row.status as ReservationStatus,
                checkinAt: row.checkin_at,
                notifiedExit: row.notified_exit,
                createdAt: row.created_at,
                userName: row.profiles?.full_name,
                userFloor: row.profiles?.floor,
                userApartment: row.profiles?.apartment,
            }));

            set({ reservations: mappedReservations, isLoading: false });
        } catch (error: any) {
            console.error('Error fetching reservations:', error);
            set({ error: error.message, isLoading: false });
        }
    },

    createReservation: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const currentUser = useAuthStore.getState().user;
            if (!currentUser) throw new Error("No authenticated user");

            const insertPayload = {
                user_id: currentUser.id,
                space_type: data.spaceType,
                start_time: data.startTime,
                end_time: data.endTime,
                status: 'active',
            };

            const { data: returningData, error } = await supabase
                .from('reservations')
                .insert([insertPayload])
                .select('*, profiles(full_name, floor, apartment)')
                .single();

            if (error) throw error;

            const newReservation: Reservation = {
                id: returningData.id,
                userId: returningData.user_id,
                spaceType: returningData.space_type as SpaceType,
                startTime: returningData.start_time,
                endTime: returningData.end_time,
                status: returningData.status as ReservationStatus,
                checkinAt: returningData.checkin_at,
                notifiedExit: returningData.notified_exit,
                createdAt: returningData.created_at,
                userName: returningData.profiles?.full_name || currentUser.fullName,
                userFloor: returningData.profiles?.floor || currentUser.floor,
                userApartment: returningData.profiles?.apartment || currentUser.apartment,
            };

            set((state) => ({
                reservations: [newReservation, ...state.reservations],
                isLoading: false,
            }));

            return newReservation;
        } catch (error: any) {
            console.error('Error creating reservation:', error);
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    cancelReservation: async (id) => {
        set({ isLoading: true, error: null });
        try {
            const { error } = await supabase
                .from('reservations')
                .update({ status: 'cancelled' })
                .eq('id', id);

            if (error) throw error;

            set((state) => ({
                reservations: state.reservations.map((res) =>
                    res.id === id ? { ...res, status: 'cancelled' } : res
                ),
                isLoading: false,
            }));
        } catch (error: any) {
            console.error('Error cancelling reservation:', error);
            set({ error: error.message, isLoading: false });
        }
    },

    checkIn: async (id) => {
        set({ isLoading: true, error: null });
        try {
            const now = new Date().toISOString();
            const { error } = await supabase
                .from('reservations')
                .update({ checkin_at: now })
                .eq('id', id);

            if (error) throw error;

            set((state) => ({
                reservations: state.reservations.map((res) =>
                    res.id === id ? { ...res, checkinAt: now } : res
                ),
                isLoading: false,
            }));
        } catch (error: any) {
            console.error('Error checking in:', error);
            set({ error: error.message, isLoading: false });
        }
    },

    getActiveReservations: () => {
        return get().reservations.filter((res) => res.status === 'active');
    },

    getUserReservations: (userId) => {
        return get().reservations.filter((res) => res.userId === userId);
    },

    getReservationsBySpace: (spaceType) => {
        return get().reservations.filter((res) => res.spaceType === spaceType);
    },

    getReservationsByStatus: (status) => {
        return get().reservations.filter((res) => res.status === status);
    },
}));

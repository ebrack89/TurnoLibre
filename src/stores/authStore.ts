/* ==========================================================================
   TurnoLibre — Auth Store (Zustand)
   Manages authentication state with Supabase
   ========================================================================== */

import { create } from 'zustand';
import { Profile } from '../lib/database.types';
import { supabase } from '../lib/supabaseClient';

interface AuthState {
    user: Profile | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    login: (email: string, password: string) => Promise<void>;
    register: (data: { fullName: string; floor: string; apartment: string; email: string; password: string }) => Promise<void>;
    changePassword: (email: string, newPassword: string) => Promise<void>;
    logout: () => Promise<void>;
    updateProfile: (data: Partial<Profile>) => Promise<void>;
    requestProfileEdit: () => Promise<void>;
    clearError: () => void;
    checkSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true, // Empieza cargando para chequear sesión inicial
    error: null,

    login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            if (data.user) {
                // Fetch profile data
                const { data: profileData, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', data.user.id)
                    .single();

                if (profileError) {
                    console.error("Error fetching profile:", profileError);
                    // Fallback create profile if missing?
                }

                const userProfile: Profile = {
                    id: data.user.id,
                    email: data.user.email || email,
                    fullName: profileData?.full_name || 'Usuario',
                    floor: profileData?.floor || '',
                    apartment: profileData?.apartment || '',
                    role: (profileData?.role as any) || 'resident',
                    editStatus: (profileData?.edit_status as any) || 'none',
                    createdAt: data.user.created_at,
                };

                set({ user: userProfile, isAuthenticated: true, isLoading: false });
            }
        } catch (error: any) {
            console.error('Login error:', error);
            set({ isLoading: false, error: 'Credenciales inválidas o usuario no encontrado.' });
            throw error;
        }
    },

    register: async (data) => {
        set({ isLoading: true, error: null });
        try {
            // 1. Create auth user
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
            });

            if (authError) throw authError;

            if (authData.user) {
                // 2. Create profile record
                const { error: profileError } = await supabase
                    .from('profiles')
                    .insert([
                        {
                            id: authData.user.id,
                            full_name: data.fullName,
                            floor: data.floor,
                            apartment: data.apartment,
                            email: data.email,
                            role: 'resident', // Default role
                            edit_status: 'none'
                        }
                    ]);

                if (profileError) {
                    console.error("Error creating profile:", profileError);
                    throw new Error("No se pudo crear el perfil del usuario.");
                }

                const newUser: Profile = {
                    id: authData.user.id,
                    email: data.email,
                    fullName: data.fullName,
                    floor: data.floor,
                    apartment: data.apartment,
                    role: 'resident',
                    editStatus: 'none',
                    createdAt: authData.user.created_at,
                };

                set({ user: newUser, isAuthenticated: true, isLoading: false });
            }
        } catch (error: any) {
            console.error('Register error:', error);
            const message = error.message.includes('already registered')
                ? 'El email ya está registrado.'
                : 'Error al registrar usuario. Intenta de nuevo.';
            set({ isLoading: false, error: message });
            throw error; // Re-throw to catch it in the component if needed (prevent navigation)
        }
    },

    changePassword: async (email, newPassword) => {
        set({ isLoading: true, error: null });
        try {
            const { error } = await supabase.auth.updateUser({
                password: newPassword
            });
            if (error) throw error;
            set({ isLoading: false });
        } catch (error: any) {
            set({ isLoading: false, error: 'No se pudo cambiar la contraseña. Asegúrate de estar validado.' });
        }
    },

    logout: async () => {
        set({ isLoading: true });
        await supabase.auth.signOut();
        set({ user: null, isAuthenticated: false, isLoading: false, error: null });
    },

    updateProfile: async (data) => {
        const currentUser = get().user;
        if (!currentUser) return;

        try {
            const updatePayload = {
                full_name: data.fullName !== undefined ? data.fullName : currentUser.fullName,
                floor: data.floor !== undefined ? data.floor : currentUser.floor,
                apartment: data.apartment !== undefined ? data.apartment : currentUser.apartment,
                // Automatically lock profile after a successful edit
                edit_status: 'none',
                ...(data.whatsapp !== undefined ? { whatsapp: data.whatsapp } : {}),
            };

            const { error } = await supabase
                .from('profiles')
                .update(updatePayload)
                .eq('id', currentUser.id);

            if (error) throw error;

            set((state) => ({
                user: state.user ? { ...state.user, ...data, editStatus: 'none' } : null,
            }));
        } catch (error) {
            console.error('Error updating profile:', error);
            // Optionally set error state here
        }
    },

    requestProfileEdit: async () => {
        const currentUser = get().user;
        if (!currentUser) return;

        try {
            const { error } = await supabase
                .from('profiles')
                .update({ edit_status: 'pending' })
                .eq('id', currentUser.id);

            if (error) throw error;

            set((state) => ({
                user: state.user ? { ...state.user, editStatus: 'pending' } : null,
            }));
        } catch (error) {
            console.error('Error requesting profile edit:', error);
            throw error;
        }
    },

    clearError: () => set({ error: null }),

    checkSession: async () => {
        try {
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error) throw error;

            if (session?.user) {
                const { data: profileData } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single();

                const userProfile: Profile = {
                    id: session.user.id,
                    email: session.user.email || '',
                    fullName: profileData?.full_name || 'Usuario',
                    floor: profileData?.floor || '',
                    apartment: profileData?.apartment || '',
                    role: (profileData?.role as any) || 'resident',
                    editStatus: (profileData?.edit_status as any) || 'none',
                    createdAt: session.user.created_at,
                };

                set({ user: userProfile, isAuthenticated: true, isLoading: false });
            } else {
                set({ user: null, isAuthenticated: false, isLoading: false });
            }
        } catch (error) {
            console.error('Error checking session:', error);
            set({ user: null, isAuthenticated: false, isLoading: false });
        }
    }
}));

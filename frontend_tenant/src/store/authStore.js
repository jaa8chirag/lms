import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '../api/axios';

/**
 * Global Auth Store using Zustand with localStorage persistence.
 * Manages the logged-in user and JWT token.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      /**
       * Login action: called after API returns user + token
       */
      setAuth: (user, token) => {
        set({ user, token, isAuthenticated: true });
      },

      /**
       * Update user info (e.g., after profile edit)
       */
      updateUser: (updates) => {
        set(state => ({ user: { ...state.user, ...updates } }));
      },

      /**
       * Logout: clears all auth state
       */
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      /**
       * Fetch fresh user data (called after token refresh or page load)
       */
      fetchMe: async () => {
        try {
          const { data } = await api.get('/auth/me');
          if (data.success) {
            set(state => ({ user: { ...state.user, ...data.user } }));
          }
        } catch (_) {
          get().logout();
        }
      },
    }),
    {
      name: 'lms-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '../types/auth.types';

// ─── State Shape ────────────────────────────────────────────────────────────
interface AuthState {
  // ── Data ──
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;        // true while checking existing session on app boot

  // ── Actions ──
  setUser: (user: AuthUser, token: string) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  updateOnboardingStatus: (complete: boolean) => void;
}

// ─── Store ──────────────────────────────────────────────────────────────────
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // ── Initial State ──
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,

      // ── Set user after successful login ──
      setUser: (user, accessToken) =>
        set({
          user,
          accessToken,
          isAuthenticated: true,
          isLoading: false,
        }),

      // ── Used during app boot to show loading state ──
      setLoading: (isLoading) => set({ isLoading }),

      // ── Full logout — clears everything ──
      logout: () =>
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
        }),

      // ── Update onboarding flag after step 3 completes ──
      updateOnboardingStatus: (complete) =>
        set((state) => ({
          user: state.user
            ? { ...state.user, isOnboardingComplete: complete }
            : null,
        })),
    }),
    {
      name: 'reconix-auth',          // localStorage key

      // Only persist these fields — never persist isLoading
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

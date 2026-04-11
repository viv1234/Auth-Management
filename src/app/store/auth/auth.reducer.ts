import { createReducer, on } from '@ngrx/store';
import { AuthUser, loadUser, loadUserSuccess, loadUserFailure, logout } from './auth.actions';

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
}

// ── localStorage helpers ─────────────────────────────────────────────────────
// Read user instantly from localStorage so the store is pre-populated on every
// page load — no network wait before username / sidebar filter works.
// Guard for SSR where localStorage does not exist.

function readUser(): AuthUser | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem('auth_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveUser(user: AuthUser): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem('auth_user', JSON.stringify(user));
}

function clearUser(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem('auth_user');
}

// ── Initial state ────────────────────────────────────────────────────────────
// Pre-populated from localStorage — available at t=0, no API call needed.

export const initialAuthState: AuthState = {
  user: readUser(),
  loading: false,
  error: null,
};

// ── Reducer ──────────────────────────────────────────────────────────────────

export const authReducer = createReducer(
  initialAuthState,

  on(loadUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(loadUserSuccess, (state, { user }) => {
    saveUser(user);           // keep localStorage in sync
    return { ...state, user, loading: false };
  }),

  on(loadUserFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  })),

  on(logout, () => {
    clearUser();              // wipe localStorage on logout
    return { user: null, loading: false, error: null }; // explicit null — not initialAuthState (which already has cached user in memory)
  })
);

import { createReducer, on } from '@ngrx/store';
import { UserItem, loadAllUsers, loadAllUsersSuccess, loadAllUsersFailure } from './users.actions';

export interface UsersState {
  users: UserItem[];
  loading: boolean;
  error: string | null;
}

// ── localStorage helpers ─────────────────────────────────────────────────────
// Cache the users list so the sidebar renders instantly on every page load
// instead of waiting for the findAllUsers GraphQL call to return.

function readUsers(): UserItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem('users_cache');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: UserItem[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem('users_cache', JSON.stringify(users));
}

// ── Initial state ────────────────────────────────────────────────────────────

export const initialUsersState: UsersState = {
  users: readUsers(),   // sidebar is pre-populated at t=0
  loading: false,
  error: null,
};

// ── Reducer ──────────────────────────────────────────────────────────────────

export const usersReducer = createReducer(
  initialUsersState,

  on(loadAllUsers, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(loadAllUsersSuccess, (state, { users }) => {
    saveUsers(users);         // keep localStorage in sync with latest data
    return { ...state, users, loading: false };
  }),

  on(loadAllUsersFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  }))
);

import { createAction, props } from '@ngrx/store';

export interface AuthUser {
  id?: number | string;
  name?: string;
  email?: string;
}

// Dispatched by Dashboard on init — triggers the Effect to call me() query
export const loadUser = createAction('[Auth] Load User');

// Dispatched by Effect when me() query succeeds
export const loadUserSuccess = createAction(
  '[Auth] Load User Success',
  props<{ user: AuthUser }>()
);

// Dispatched by Effect when me() query fails
export const loadUserFailure = createAction(
  '[Auth] Load User Failure',
  props<{ error: string }>()
);

// Dispatched by logout button — clears auth state
export const logout = createAction('[Auth] Logout');

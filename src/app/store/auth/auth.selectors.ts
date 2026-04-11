import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.reducer';

// Points to the 'auth' slice of the global store
const selectAuthState = createFeatureSelector<AuthState>('auth');

// Select the logged-in user object
export const selectUser = createSelector(selectAuthState, (state) => state.user);

// Select the loading flag
export const selectAuthLoading = createSelector(selectAuthState, (state) => state.loading);

// Select the error message
export const selectAuthError = createSelector(selectAuthState, (state) => state.error);

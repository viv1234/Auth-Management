import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UsersState } from './users.reducer';

// Points to the 'users' slice of the global store
const selectUsersState = createFeatureSelector<UsersState>('users');

// Select the users array
export const selectAllUsers = createSelector(selectUsersState, (state) => state.users);

// Select the loading flag
export const selectUsersLoading = createSelector(selectUsersState, (state) => state.loading);

// Select the error message
export const selectUsersError = createSelector(selectUsersState, (state) => state.error);

import { createAction, props } from '@ngrx/store';

export interface UserItem {
  id?: number;
  name?: string;
  email?: string;
}

// Dispatched by Dashboard on init — triggers the Effect to call findAllUsers() query
export const loadAllUsers = createAction('[Users] Load All Users');

// Dispatched by Effect when findAllUsers() query succeeds
export const loadAllUsersSuccess = createAction(
  '[Users] Load All Users Success',
  props<{ users: UserItem[] }>()
);

// Dispatched by Effect when findAllUsers() query fails
export const loadAllUsersFailure = createAction(
  '[Users] Load All Users Failure',
  props<{ error: string }>()
);

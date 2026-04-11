import { createSelector, createFeatureSelector } from '@ngrx/store';
import { TypingState } from './typing.reducer';

export const selectTypingState = createFeatureSelector<TypingState>('typing');

export const selectTypingUser = (room: string) => createSelector(
  selectTypingState,
  (state) => state.typingUsers[room] ?? null
);
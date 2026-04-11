import { createSelector, createFeatureSelector } from '@ngrx/store';
import { OnlineState } from './online.reducer';

export const selectOnlineState = createFeatureSelector<OnlineState>('online');

export const selectOnlineUserIds = createSelector(
    selectOnlineState,
    (state) => state.onlineUserIds
);

export const selectIsUserOnline = (userId: string) => createSelector(
    selectOnlineState,
    (state) => state.onlineUserIds.includes(userId)
)
import { createReducer, on } from '@ngrx/store';
import { userOnline, userOffline, setOnlineUsers } from './online.actions';

export interface OnlineState{
    onlineUserIds:string[]
}

export const initialState:OnlineState = {
    onlineUserIds:[]
}

export const onlineReducer = createReducer(
    initialState,
    on(setOnlineUsers, (state, { userIds }) => ({
        ...state,
        onlineUserIds: userIds   
    })),

    on(userOnline, (state, { userId }) => ({
        ...state,
        onlineUserIds: [...state.onlineUserIds, userId]
    })),

    on(userOffline, (state, { userId }) => ({
        ...state,
        onlineUserIds: state.onlineUserIds.filter(id => id !== userId)
    }))
)
import { createAction, props } from "@ngrx/store";

export const userOnline = createAction(
    '[Online] User Online',
    props<{ userId: string }>()
)

export const userOffline = createAction(
    '[Online] User Offline',      // ← [Offline] → [Online] fix kiya
    props<{ userId: string }>()
)

export const setOnlineUsers = createAction(
    '[Online] Set Online Users',
    props<{ userIds: string[] }>()  // ← string → string[] fix kiya (array!)
)
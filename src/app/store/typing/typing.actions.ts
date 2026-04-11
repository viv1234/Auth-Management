import { createAction, props } from "@ngrx/store";

export const userTyping = createAction(
  '[Typing] User Typing',
  props<{ room: string; userName: string }>()
)

export const userStoppedTyping = createAction(
  '[Typing] User Stopped Typing',
  props<{ room: string }>()
)
import { createReducer, on } from '@ngrx/store';
import { userTyping, userStoppedTyping } from './typing.actions';

export interface TypingState{
  typingUsers: {[room:string]:string | null}
}

export const initialState: TypingState = {
  typingUsers:{}
}

export const typingReducer = createReducer(
  initialState,
  on(userTyping, (state, { room, userName }) => ({
    ...state,
    typingUsers: {
      ...state.typingUsers,   // ← doosre rooms ki state rakho
      [room]: userName        // ← sirf is room ko update karo
    }
  })),
  on(userStoppedTyping, (state, { room }) => ({
    ...state,
    typingUsers: {
      ...state.typingUsers,
      [room]: null            // ← null matlab koi nahi type kar raha
    }
  })) 
)

  
   
  
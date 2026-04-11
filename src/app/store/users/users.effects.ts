import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { switchMap, catchError } from 'rxjs/operators';
import { from, of } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { Auth } from '../../features/auth/services/auth';
import { loadAllUsers, loadAllUsersSuccess, loadAllUsersFailure } from './users.actions';

@Injectable()
export class UsersEffects {

  // inject() runs during field initialization — always available when effects are defined
  private actions$ = inject(Actions);
  private authService = inject(Auth);

  // Listens for loadAllUsers → calls findAllUsers() as Promise (zone-safe) → dispatches success or failure
  loadAllUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadAllUsers),
      switchMap(() =>
        from(firstValueFrom(this.authService.findAllUsers())).pipe(
          switchMap((users) => of(loadAllUsersSuccess({ users }))),
          catchError(() => of(loadAllUsersFailure({ error: 'Failed to load users.' })))
        )
      )
    )
  );
}

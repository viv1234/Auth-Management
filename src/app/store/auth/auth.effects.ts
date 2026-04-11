import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { switchMap, catchError, tap } from 'rxjs/operators';
import { from, of } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { Auth } from '../../features/auth/services/auth';
import { loadUser, loadUserSuccess, loadUserFailure, logout } from './auth.actions';

@Injectable()
export class AuthEffects {

  // inject() runs during field initialization — always available when effects are defined
  private actions$ = inject(Actions);
  private authService = inject(Auth);
  private router = inject(Router);

  // Listens for loadUser → calls me() as Promise (zone-safe) → dispatches success or failure
  loadUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadUser),
      switchMap(() =>
        from(firstValueFrom(this.authService.me())).pipe(
          switchMap((user) => of(loadUserSuccess({ user: user ?? {} }))),
          catchError(() => of(loadUserFailure({ error: 'Session expired. Please login again.' })))
        )
      )
    )
  );

  // Listens for logout → clears token → redirects to login
  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(logout),
      tap(() => {
        localStorage.removeItem('token');
        this.router.navigate(['/auth/login']);
      })
    ),
    { dispatch: false }
  );
}

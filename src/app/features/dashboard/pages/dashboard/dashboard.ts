import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { loadUser, logout } from '../../../../store/auth/auth.actions';
import { loadAllUsers } from '../../../../store/users/users.actions';
import { selectUser, selectAuthLoading, selectAuthError } from '../../../../store/auth/auth.selectors';
import { selectAllUsers, selectUsersLoading } from '../../../../store/users/users.selectors';
import { AuthUser } from '../../../../store/auth/auth.actions';
import { UserItem } from '../../../../store/users/users.actions';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {

  // Observables from the Store — template uses async pipe
  user$: Observable<AuthUser | null>;
  users$: Observable<UserItem[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  constructor(private store: Store) {
    this.user$    = this.store.select(selectUser);
    this.users$   = this.store.select(selectAllUsers);
    this.loading$ = this.store.select(selectAuthLoading);
    this.error$   = this.store.select(selectAuthError);
  }

  ngOnInit(): void {
    // Dispatch actions — Effects handle the API calls
    this.store.dispatch(loadUser());
    this.store.dispatch(loadAllUsers());
  }

  logout(): void {
    // Dispatch logout — Effect clears token and redirects
    this.store.dispatch(logout());
  }
}

import { Injectable } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { filter, map } from 'rxjs/operators';
import {
  REGISTER_MUTATION,
  LOGIN_MUTATION,
  ME_QUERY,
  FIND_ALL_USERS_QUERY,
} from '../../../graphql/auth.operations';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  constructor(private apollo: Apollo) {}

  // Register a new user
  register(input: { name: string; email: string; password: string }) {
    return this.apollo
      .mutate<{ register: { id: number; name: string; email: string } }>({
        mutation: REGISTER_MUTATION,
        variables: { input },
      })
      .pipe(map((res) => res.data?.register));
  }

  // Login and retrieve access_token
  login(input: { email: string; password: string }) {
    return this.apollo
      .mutate<{ login: { access_token: string } }>({
        mutation: LOGIN_MUTATION,
        variables: { input },
      })
      .pipe(map((res) => res.data?.login));
  }

  // Get the currently authenticated user
  me() {
    return this.apollo
      .watchQuery<{ me: { id: number; name: string; email: string } }>({
        query: ME_QUERY,
        fetchPolicy: 'network-only',
      })
      .valueChanges
      .pipe(
        filter((res) => !res.loading),  // skip loading emission, wait for actual data
        map((res) => res.data?.me)
      );
  }

  // Get all users
  findAllUsers() {
    return this.apollo
      .watchQuery<{ findAllUsers: { id: number; name: string; email: string }[] }>({
        query: FIND_ALL_USERS_QUERY,
        fetchPolicy: 'network-only',
      })
      .valueChanges
      .pipe(
        filter((res) => !res.loading),  // skip loading emission, wait for actual data
        map((res) => res.data?.findAllUsers ?? [])
      );
  }
}

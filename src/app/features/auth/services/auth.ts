import { Injectable } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { map } from 'rxjs/operators';
import {
  REGISTER_MUTATION,
  LOGIN_MUTATION,
  ME_QUERY,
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
      .query<{ me: { id: number; name: string; email: string } }>({
        query: ME_QUERY,
      })
      .pipe(map((res) => res.data?.me));
  }
}

import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';

// Resolves to the machine running the backend — works on localhost AND any LAN IP (e.g. 10.163.213.169)
function getBackendUrl(): string {
  if (typeof window !== 'undefined') {
    return `http://${window.location.hostname}:3000`;
  }
  return 'http://localhost:3000'; // SSR server-side fallback
}
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { authInterceptor } from './core/interceptors/auth-interceptor';

// Apollo
import { provideApollo } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { InMemoryCache } from '@apollo/client/core';
import { inject } from '@angular/core';

// NgRx
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { authReducer } from './store/auth/auth.reducer';
import { usersReducer } from './store/users/users.reducer';
import { AuthEffects } from './store/auth/auth.effects';
import { UsersEffects } from './store/users/users.effects';
import { typingReducer } from './store/typing/typing.reducer';
import { onlineReducer } from './store/online/online.reducer';

@NgModule({
  declarations: [App],
  imports: [
    BrowserModule,
    AppRoutingModule,

    // Register reducers — 'auth' and 'users' are the slice names used in selectors
    StoreModule.forRoot({
      auth: authReducer,
      users: usersReducer,
      typing: typingReducer,
      online: onlineReducer       // ← onlineUser → online (selector se match karna chahiye)
    }),

    // Register effects
    EffectsModule.forRoot([AuthEffects, UsersEffects]),

    // Redux DevTools — inspect state in browser (disable in production)
    StoreDevtoolsModule.instrument({ maxAge: 25 }),
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideApollo(() => {
      const httpLink = inject(HttpLink);
      return {
        link: httpLink.create({ uri: `${getBackendUrl()}/graphql` }),
        cache: new InMemoryCache(),
        defaultOptions: {
          watchQuery: { fetchPolicy: 'network-only' },
        },
      };
    }),
  ],
  bootstrap: [App],
})
export class AppModule {}

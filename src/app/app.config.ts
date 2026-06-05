import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { LocalStateService } from '@shared/services/local-state.service';
import { provideLocalApi } from '@api/provide-local-api';
import { AuthService } from '@shared/services/auth.service';
import { catchError, of } from 'rxjs';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),

    provideAppInitializer(() => {
      const authService = inject(AuthService);

      return authService.loadUser().pipe(
        catchError(() => {
          authService.logout();

          // ignore the error
          return of(undefined);
        }),
      );
    }),

    // Local storage
    provideAppInitializer(() => {
      inject(LocalStateService);
    }),
    provideLocalApi(),
  ],
};

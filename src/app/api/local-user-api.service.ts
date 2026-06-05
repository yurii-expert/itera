import { UserApiService } from '@api/user-api.service';
import { inject, Injectable } from '@angular/core';
import { delay, Observable, of, switchMap, throwError } from 'rxjs';
import { AuthTokens } from '@shared/models/auth-tokens';
import { LocalStateService } from '@shared/services/local-state.service';
import { ErrorResponse } from '@shared/models/error-response';
import { ClientRequest } from '@shared/models/client-request';
import { ClientProfile } from '@shared/models/client-profile';
import { UserProfile } from '@shared/models/user-profile';
import { authStorageKey } from '@shared/consts/auth-storage-key';

@Injectable()
export class LocalUserApiService extends UserApiService {
  private readonly stateService = inject(LocalStateService);

  private readonly delay = this.stateService.apiDelay;

  override auth(username: string, password: string): Observable<AuthTokens> {
    for (const user of [...this.stateService.admins(), ...this.stateService.clients()]) {
      if (user.username === username) {
        if (user.password !== password) {
          break;
        }

        return of({ accessToken: user.username, refreshToken: '' }).pipe(delay(this.delay));
      }
    }

    return this.throwErrorResponse('Incorrect login or password');
  }

  override getUser(): Observable<UserProfile> {
    const authData = localStorage.getItem(authStorageKey) ?? sessionStorage.getItem(authStorageKey);

    if (authData !== null) {
      const tokens = JSON.parse(authData) satisfies AuthTokens;
      const username = tokens.accessToken;

      for (const user of [...this.stateService.admins(), ...this.stateService.clients()]) {
        if (user.username === username) {
          return of(user).pipe(delay(this.delay));
        }
      }
    }

    return this.throwErrorResponse('User not found');
  }

  override createClient(request: ClientRequest): Observable<ClientProfile> {
    return this.stateService.createClient(request).pipe(delay(this.delay));
  }

  override updateClient(request: ClientRequest): Observable<ClientProfile> {
    return this.stateService.updateClient(request).pipe(delay(this.delay));
  }

  override deleteClient(username: string): Observable<void> {
    const ok = this.stateService.deleteClient(username);

    if (!ok) {
      return this.throwErrorResponse('Client not found');
    }

    return of(undefined).pipe(delay(this.delay));
  }

  private throwErrorResponse(...messages: string[]): Observable<never> {
    return of(undefined).pipe(
      delay(this.delay),
      switchMap(() => {
        return throwError((): ErrorResponse => ({ messages }));
      }),
    );
  }
}

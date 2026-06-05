import { computed, inject, Service, signal } from '@angular/core';
import { UserProfile } from '@shared/models/user-profile';
import { map, Observable } from 'rxjs';
import { UserApiService } from '@api/user-api.service';
import { Router } from '@angular/router';
import { authStorageKey } from '@shared/consts/auth-storage-key';

@Service()
export class AuthService {
  private readonly userApiService = inject(UserApiService);
  private readonly router = inject(Router);

  private readonly profileState = signal<UserProfile | null>(null);

  readonly profile = this.profileState.asReadonly();

  readonly isAdmin = computed<boolean>(() => this.profile()?.usertype === 'admin');
  readonly isClient = computed<boolean>(() => this.profile()?.usertype === 'client');

  loadUser(): Observable<void> {
    return this.userApiService.getUser().pipe(
      map(user => {
        this.profileState.set(user);
      }),
    );
  }

  authenticate(username: string, password: string, remember: boolean): Observable<void> {
    return this.userApiService.auth(username, password).pipe(
      map(tokens => {
        const storage = remember ? localStorage : sessionStorage;
        storage.setItem(authStorageKey, JSON.stringify(tokens));
      }),
    );
  }

  logout(): void {
    localStorage.removeItem(authStorageKey);
    sessionStorage.removeItem(authStorageKey);
    this.profileState.set(null);
    this.router.navigate(['/']);
  }
}

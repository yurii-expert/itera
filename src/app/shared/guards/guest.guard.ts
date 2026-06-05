import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '@shared/services/auth.service';

export const guestGuard: CanActivateFn = () => {
  return inject(AuthService).profile() === null;
};

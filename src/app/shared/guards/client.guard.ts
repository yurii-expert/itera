import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '@shared/services/auth.service';

export const clientGuard: CanActivateFn = () => {
  const authService = inject(AuthService);

  return authService.profile() !== null && authService.isClient();
};

import { Routes } from '@angular/router';
import { guestGuard } from '@shared/guards/guest.guard';
import { adminGuard } from '@shared/guards/admin.guard';
import { clientGuard } from '@shared/guards/client.guard';
import { inject } from '@angular/core';
import { AuthService } from '@shared/services/auth.service';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () => import('@auth/routes').then(r => r.routes),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('@admin/routes').then(r => r.routes),
  },
  {
    path: 'client',
    canActivate: [clientGuard],
    loadChildren: () => import('@client/routes').then(r => r.routes),
  },
  {
    path: '**',
    redirectTo: () => {
      const authService = inject(AuthService);

      if (authService.isAdmin()) {
        return '/admin';
      } else if (authService.isClient()) {
        return '/client';
      }

      return '/auth';
    },
  },
];

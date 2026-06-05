import { Routes } from '@angular/router';
import { AuthShellComponent } from '@app/areas/auth/auth-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AuthShellComponent,
    children: [
      {
        path: 'signin',
        loadComponent: () => import('@auth/signin/signin.component').then(c => c.SigninComponent),
      },
      { path: '**', redirectTo: 'signin' },
    ],
  },
];

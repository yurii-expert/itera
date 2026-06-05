import { Routes } from '@angular/router';
import { ClientShellComponent } from '@client/client-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: ClientShellComponent,
    children: [
      {
        path: 'trips',
        loadComponent: () => import('@client/trips/trips.component').then(c => c.TripsComponent),
      },
      { path: '**', redirectTo: 'trips' },
    ],
  },
];

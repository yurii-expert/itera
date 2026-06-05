import { Routes } from '@angular/router';
import { AdminShellComponent } from '@admin/admin-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AdminShellComponent,
    children: [
      {
        path: 'clients',
        loadComponent: () => import('@admin/clients/clients.component').then(c => c.ClientsComponent),
      },
      {
        path: 'client/:username',
        loadComponent: () => import('@admin/client/client.component').then(c => c.ClientComponent),
      },
      {
        path: 'client',
        loadComponent: () => import('@admin/client/client.component').then(c => c.ClientComponent),
      },
      {
        path: 'trip',
        loadComponent: () => import('@admin/trip/trip.component').then(c => c.TripComponent),
      },
      {
        path: 'trip/:id',
        loadComponent: () => import('@admin/trip/trip.component').then(c => c.TripComponent),
      },
      {
        path: 'trips',
        loadComponent: () => import('@admin/trips/trips.component').then(c => c.TripsComponent),
      },
      { path: '**', redirectTo: 'clients' },
    ],
  },
];

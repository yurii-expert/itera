import { Component, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef,
  MatTable,
  MatTableDataSource,
} from '@angular/material/table';
import { TripApiService } from '@api/trip-api.service';
import { finalize, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '@shared/services/auth.service';
import { ClientAssignmentTrip } from '@shared/models/client-assignment-trip';
import { DatePipe } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { TripStatus } from '@shared/models/trip-status';
import { MatFormField, MatLabel } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';

@Component({
  selector: 'app-trips',
  imports: [
    DatePipe,
    MatButton,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderRow,
    MatHeaderRowDef,
    MatIcon,
    MatProgressSpinner,
    MatRow,
    MatRowDef,
    MatTable,
    RouterLink,
    MatHeaderCellDef,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
  ],
  templateUrl: './trips.component.html',
  styleUrl: './trips.component.scss',
})
export class TripsComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly tripApiService = inject(TripApiService);
  private readonly authService = inject(AuthService);

  readonly dataSource = new MatTableDataSource<ClientAssignmentTrip>([]);
  readonly displayedColumns = ['name', 'date', 'destination', 'actions'];

  readonly isLoading = signal<boolean>(true);

  readonly TripStatus = TripStatus;

  constructor() {
    effect(() => {
      untracked(() => {
        this.loadAssignedTrips();
      });
    });
  }

  changeTripStatus(tripAssignment: ClientAssignmentTrip, status: TripStatus): void {
    this.isLoading.set(true);

    this.tripApiService
      .saveAssignedTripStatus(this.authService.profile()?.username ?? '', tripAssignment.trip.id, status)
      .pipe(
        take(1),
        finalize(() => {
          this.isLoading.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  private loadAssignedTrips(): void {
    this.tripApiService
      .getAssignedTrips(this.authService.profile()?.username ?? '')
      .pipe(
        take(1),
        finalize(() => {
          this.isLoading.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(trips => {
        this.dataSource.data = trips;
      });
  }
}

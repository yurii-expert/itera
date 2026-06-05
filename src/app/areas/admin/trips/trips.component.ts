import { Component, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TripApiService } from '@api/trip-api.service';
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
import { Trip } from '@shared/models/trip';
import { finalize, map, of, switchMap, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ConfirmDialogComponent } from '@shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-trips',
  imports: [
    MatButton,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderRow,
    MatHeaderRowDef,
    MatIcon,
    MatIconButton,
    MatProgressSpinner,
    MatRow,
    MatRowDef,
    MatTable,
    RouterLink,
    MatHeaderCellDef,
    DatePipe,
  ],
  templateUrl: './trips.component.html',
  styleUrl: './trips.component.scss',
})
export class TripsComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly tripApiService = inject(TripApiService);
  private readonly dialog = inject(MatDialog);

  readonly dataSource = new MatTableDataSource<Trip>([]);
  readonly displayedColumns = ['name', 'date', 'destination', 'actions'];

  readonly isLoading = signal<boolean>(true);

  constructor() {
    effect(() => {
      untracked(() => {
        this.loadTrips();
      });
    });
  }

  deleteTrip(trip: Trip): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        content: `Are you sure you want to delete trip ${trip.name}?`,
      },
    });

    this.destroyRef.onDestroy(() => {
      dialogRef.close(false);
    });

    dialogRef
      .afterClosed()
      .pipe(
        switchMap(result => {
          if (result !== true) {
            return of(false);
          }

          this.isLoading.set(true);

          return this.tripApiService.deleteTrip(trip.id).pipe(map(() => true));
        }),
      )
      .subscribe(ok => {
        if (ok) {
          this.loadTrips();
        }
      });
  }

  private loadTrips(): void {
    this.tripApiService
      .getTrips()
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

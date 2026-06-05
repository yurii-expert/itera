import { Component, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import { ClientApiService } from '@api/client-api.service';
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
import { ClientProfile } from '@shared/models/client-profile';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { finalize, map, of, switchMap, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '@shared/components/confirm-dialog/confirm-dialog.component';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-clients',
  imports: [
    MatButton,
    MatIcon,
    MatTable,
    MatColumnDef,
    MatHeaderCell,
    MatCell,
    MatHeaderCellDef,
    MatCellDef,
    MatHeaderRow,
    MatRow,
    MatHeaderRowDef,
    MatRowDef,
    MatProgressSpinner,
    MatIconButton,
    RouterLink,
  ],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.scss',
})
export class ClientsComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly clientApiService = inject(ClientApiService);
  private readonly dialog = inject(MatDialog);

  readonly dataSource = new MatTableDataSource<ClientProfile>([]);
  readonly displayedColumns = ['username', 'name', 'country', 'actions'];

  readonly isLoading = signal<boolean>(true);

  constructor() {
    effect(() => {
      untracked(() => {
        this.loadClients();
      });
    });
  }

  deleteClient(client: ClientProfile): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        content: `Are you sure you want to delete client ${client.name}?`,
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

          return this.clientApiService.deleteClient(client.username).pipe(map(() => true));
        }),
      )
      .subscribe(ok => {
        if (ok) {
          this.loadClients();
        }
      });
  }

  private loadClients(): void {
    this.clientApiService
      .getClients()
      .pipe(
        take(1),
        finalize(() => {
          this.isLoading.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(clients => {
        this.dataSource.data = clients;
      });
  }
}

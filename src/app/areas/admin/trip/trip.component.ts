import { Component, computed, DestroyRef, effect, inject, input, linkedSignal, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TripApiService } from '@api/trip-api.service';
import { Trip } from '@shared/models/trip';
import { form, FormField, FormRoot, readonly, required, submit } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardFooter, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatError, MatFormField, MatHint, MatInput, MatLabel } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { defaultTripFormModel, TripFormModel } from '@admin/models/trip-form-model';
import { finalize, firstValueFrom, take } from 'rxjs';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { isErrorResponse } from '@shared/functions/is-error-response';
import { TripRequest } from '@shared/models/trip-request';
import { MatListOption, MatSelectionList } from '@angular/material/list';
import { ClientApiService } from '@api/client-api.service';
import { ClientProfile } from '@shared/models/client-profile';

@Component({
  selector: 'app-trip',
  imports: [
    FormRoot,
    MatButton,
    MatCard,
    MatCardContent,
    MatCardFooter,
    MatCardHeader,
    MatCardTitle,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    MatProgressSpinner,
    FormField,
    MatDatepickerModule,
    MatHint,
    MatSelectionList,
    MatListOption,
  ],
  templateUrl: './trip.component.html',
  styleUrl: './trip.component.scss',
  providers: [provideNativeDateAdapter()],
})
export class TripComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly tripApiService = inject(TripApiService);
  private readonly clientApiService = inject(ClientApiService);

  readonly id = input<string | undefined>();

  readonly isNew = computed<boolean>(() => {
    return this.id() === undefined;
  });

  readonly isLoading = signal<boolean>(true);
  readonly isClientsLoading = signal<boolean>(true);
  readonly submittingAssignedClients = signal<boolean>(false);

  readonly trip = signal<Trip | null>(null);

  readonly formModel = linkedSignal<TripFormModel>(() => {
    const trip = this.trip();

    if (trip === null) {
      return defaultTripFormModel;
    }

    return {
      name: trip.name,
      date: trip.date,
      destination: trip.destination,
    };
  });
  readonly form = form(this.formModel, schemaPath => {
    readonly(schemaPath, { when: () => this.form().submitting() });

    required(schemaPath.name, { message: 'Please enter a name' });
    required(schemaPath.date, { message: 'Please enter a valid date' });
    required(schemaPath.destination, { message: 'Please enter a destination' });
  });

  readonly clients = toSignal(this.clientApiService.getClients());

  readonly assignedClients = signal(new Set<ClientProfile['username']>([]));

  constructor() {
    effect(() => {
      const id = this.id();

      if (id === undefined) {
        this.isLoading.set(false);
        this.isClientsLoading.set(false);
      } else {
        untracked(() => {
          this.loadTrip(Number(id));
          this.loadAssignedClients(Number(id));
        });
      }
    });
  }

  async submit(event: Event): Promise<void> {
    event.preventDefault();

    if (this.form().submitting()) {
      return;
    }

    const ok = await submit(this.form, {
      action: async field => {
        const request: TripRequest = {
          id: Number(this.id() ?? 0),
          name: field.name().value().trim(),
          date: field.date().value(),
          destination: field.destination().value().trim(),
        };

        try {
          if (this.isNew()) {
            await firstValueFrom(this.tripApiService.createTrip(request));
          } else {
            await firstValueFrom(this.tripApiService.updateTrip(request));
          }
        } catch (error) {
          if (isErrorResponse(error)) {
            return {
              kind: 'serverError',
              message: error.messages[0],
              fieldTree: this.isNew() ? field.name : field.name,
            };
          }

          console.error(error);
        }

        return [];
      },
      onInvalid: field => {
        const firstError = field().errorSummary()[0];
        firstError?.fieldTree().focusBoundControl();
      },
    });

    if (!ok) {
      return;
    }

    await this.router.navigate(['/admin/trips']);
  }

  saveAssignedClients(): void {
    if (this.submittingAssignedClients()) {
      return;
    }

    this.submittingAssignedClients.set(true);

    const clients = [...this.assignedClients().values()];

    this.tripApiService
      .saveAssignedClients(Number(this.id()), clients)
      .pipe(
        take(1),
        finalize(() => {
          this.submittingAssignedClients.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  assignClient(assign: boolean, username: string): void {
    this.assignedClients.update(set => {
      const clients = new Set<string>(set);

      if (assign) {
        clients.add(username);
      } else {
        clients.delete(username);
      }

      return clients;
    });
  }

  private loadTrip(id: number): void {
    this.isLoading.set(true);

    this.tripApiService
      .getTrip(id)
      .pipe(
        take(1),
        finalize(() => {
          this.isLoading.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: trip => {
          this.trip.set(trip);
        },
        error: error => {
          console.error(error);
          this.router.navigate(['/admin/trips']);
        },
      });
  }

  private loadAssignedClients(tripId: number): void {
    this.isClientsLoading.set(true);

    this.tripApiService
      .getAssignedClients(tripId)
      .pipe(
        take(1),
        finalize(() => {
          this.isClientsLoading.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: clients => {
          this.assignedClients.set(new Set<string>(clients.map(client => client.username)));
        },
        error: error => {
          console.error(error);
          this.router.navigate(['/admin/trips']);
        },
      });
  }
}

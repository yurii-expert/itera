import { Component, computed, DestroyRef, effect, inject, input, linkedSignal, signal, untracked } from '@angular/core';
import { ClientApiService } from '@api/client-api.service';
import { finalize, firstValueFrom, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ClientProfile } from '@shared/models/client-profile';
import { Router } from '@angular/router';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { ClientFormModel, defaultClientFormModel } from '@admin/models/client-form-model';
import { disabled, form, FormField, FormRoot, readonly, required, submit } from '@angular/forms/signals';
import { MatError, MatFormField, MatInput, MatLabel } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardFooter, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { ClientRequest } from '@shared/models/client-request';
import { isErrorResponse } from '@shared/functions/is-error-response';

@Component({
  selector: 'app-client',
  imports: [
    MatProgressSpinner,
    FormRoot,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    FormField,
    MatButton,
    MatCard,
    MatCardContent,
    MatCardFooter,
    MatCardHeader,
    MatCardTitle,
  ],
  templateUrl: './client.component.html',
  styleUrl: './client.component.scss',
})
export class ClientComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly clientApiService = inject(ClientApiService);

  readonly username = input<string | undefined>();

  readonly isNew = computed<boolean>(() => {
    return this.username() === undefined;
  });

  readonly isLoading = signal<boolean>(true);

  readonly client = signal<ClientProfile | null>(null);

  readonly formModel = linkedSignal<ClientFormModel>(() => {
    const client = this.client();

    if (client === null) {
      return defaultClientFormModel;
    }

    return {
      username: client.username,
      password: '',
      name: client.name,
      country: client.country,
    };
  });
  readonly form = form(this.formModel, schemaPath => {
    readonly(schemaPath, { when: () => this.form().submitting() });

    disabled(schemaPath.username, { when: () => !this.isNew() });

    required(schemaPath.username, { message: 'Please enter a valid username' });
    required(schemaPath.password, { message: 'Please enter a password', when: () => this.isNew() });
    required(schemaPath.name, { message: 'Please enter a name' });
    required(schemaPath.country, { message: 'Please enter a country' });
  });

  constructor() {
    effect(() => {
      const username = this.username();

      if (username === undefined) {
        this.isLoading.set(false);
      } else {
        untracked(() => {
          this.loadClient(username);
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
        const request: ClientRequest = {
          username: field.username().value().toLowerCase().trim(),
          password: field.password().value(),
          name: field.name().value().trim(),
          country: field.country().value().trim(),
        };

        try {
          if (this.isNew()) {
            await firstValueFrom(this.clientApiService.createClient(request));
          } else {
            await firstValueFrom(this.clientApiService.updateClient(request));
          }
        } catch (error) {
          if (isErrorResponse(error)) {
            return {
              kind: 'serverError',
              message: error.messages[0],
              fieldTree: this.isNew() ? field.username : field.name,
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

    await this.router.navigate(['/admin/clients']);
  }

  private loadClient(username: string): void {
    this.isLoading.set(true);

    this.clientApiService
      .getClient(username)
      .pipe(
        take(1),
        finalize(() => {
          this.isLoading.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: client => {
          this.client.set(client);
        },
        error: error => {
          console.error(error);
          this.router.navigate(['/admin/clients']);
        },
      });
  }
}

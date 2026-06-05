import { Component, inject, signal } from '@angular/core';
import { MatError, MatFormField, MatInput, MatLabel } from '@angular/material/input';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatButton } from '@angular/material/button';
import { defaultSignInFormModel, SignInFormModel } from '@auth/models/signin-form-model';
import { form, FormField, FormRoot, readonly, required, submit } from '@angular/forms/signals';
import { AuthService } from '@shared/services/auth.service';
import { firstValueFrom } from 'rxjs';
import { isErrorResponse } from '@shared/functions/is-error-response';
import { Router } from '@angular/router';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-signin',
  imports: [
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
    MatCheckbox,
    MatButton,
    FormRoot,
    FormField,
    MatProgressSpinner,
  ],
  templateUrl: './signin.component.html',
  styleUrl: './signin.component.scss',
})
export class SigninComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly formModel = signal<SignInFormModel>(defaultSignInFormModel);

  readonly form = form(this.formModel, schemaPath => {
    readonly(schemaPath, { when: () => this.form().submitting() });

    required(schemaPath.username, { message: 'Please enter a valid username' });
    required(schemaPath.password, { message: 'Please enter a password' });
  });

  async submit(event: Event): Promise<void> {
    event.preventDefault();

    if (this.form().submitting()) {
      return;
    }

    const ok = await submit(this.form, {
      action: async field => {
        const username = field.username().value().toLowerCase();
        const password = field.password().value();
        const remember = field.remember().value();

        try {
          await firstValueFrom(this.authService.authenticate(username, password, remember));
          await firstValueFrom(this.authService.loadUser());
        } catch (error) {
          if (isErrorResponse(error)) {
            return {
              kind: 'serverError',
              message: error.messages[0],
              fieldTree: field.username,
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

    if (this.authService.isAdmin()) {
      await this.router.navigate(['/admin']);
    } else if (this.authService.isClient()) {
      await this.router.navigate(['/client']);
    }
  }
}

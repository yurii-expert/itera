import { Component, inject } from '@angular/core';
import { AuthService } from '@shared/services/auth.service';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'app-header',
  imports: [MatMenu, MatIcon, MatMenuItem, MatMenuTrigger, MatButton],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private readonly authService = inject(AuthService);

  readonly profile = this.authService.profile;

  logout(): void {
    this.authService.logout();
  }
}

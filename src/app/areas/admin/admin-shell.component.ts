import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HeaderComponent } from '@shared/components/header/header.component';
import { MatListItem, MatNavList } from '@angular/material/list';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, HeaderComponent, MatNavList, MatListItem, RouterLink, RouterLinkActive],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
})
export class AdminShellComponent {}

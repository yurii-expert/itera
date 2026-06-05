import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HeaderComponent } from '@shared/components/header/header.component';
import { MatListItem, MatNavList } from '@angular/material/list';

@Component({
  selector: 'app-client-shell',
  imports: [RouterOutlet, HeaderComponent, MatListItem, MatNavList, RouterLink, RouterLinkActive],
  templateUrl: './client-shell.component.html',
  styleUrl: './client-shell.component.scss',
})
export class ClientShellComponent {}

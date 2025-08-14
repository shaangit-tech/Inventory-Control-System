import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatButtonModule, MatIcon],
  template: `
   <mat-toolbar color="primary">
      <span>Inventory System</span>
      <span class="spacer"></span>
      
      <span *ngIf="authService.isLoggedIn()" class="user-info">
       <mat-icon class="avatar">account_circle</mat-icon>
         {{ authService.getUsername() || 'Guest' }} ({{ authService.getUserRole() }})
         <button mat-button color="accent" (click)="logout()">Logout</button>
      </span>
    </mat-toolbar>
    <router-outlet></router-outlet>
  `,
  styles: [`
    .spacer {
      flex: 1 1 auto;
    }

    .user-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.avatar {
  font-size: 28px;
}
  `]
})
export class TopBarComponent {
  constructor(public authService: AuthService, private router: Router) { }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

}

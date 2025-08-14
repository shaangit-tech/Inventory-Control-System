import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';

@Component({
  selector: 'app-unathorized',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
     <div class="center">
      <mat-card class="unauthorized-card">
        <mat-icon class="icon" color="warn">block</mat-icon>
        <h2>Access Denied</h2>
        <p>You do not have permission to view this page.</p>
        <button mat-raised-button color="primary" (click)="goHome()">Back to Home</button>
      </mat-card>
    </div>
  `,
  styles: [`
    .center {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 80vh;
    }
    .unauthorized-card {
      text-align: center;
      padding: 2rem;
      max-width: 400px;
    }
    .icon {
      font-size: 60px;
      margin-bottom: 1rem;
    }
  `]
})
export class UnathorizedComponent {
  constructor(private router: Router) {}

  goHome() {
    this.router.navigate(['/']);
  }

}

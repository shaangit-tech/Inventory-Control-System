import { Component, inject, OnInit } from '@angular/core';
import { InventoryService } from '../../inventory/services/inventory.service';
import { MatCardModule } from '@angular/material/card';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, NgChartsModule, MatIcon],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  summary: { category: string; count: number }[] = [];

  totalItems = 0;
  lowStock = 0;

  dataLoaded = false;

  // chartData: ChartConfiguration<'bar'>['data'] = {
  //   labels: [],
  //   datasets: [
  //     { data: [], label: 'Items per Category' }
  //   ]
  // };
  chartData: ChartConfiguration<'pie'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [
          '#42A5F5', '#66BB6A', '#FFA726', '#AB47BC', '#FF7043',
          '#29B6F6', '#EC407A', '#9CCC65', '#FFCA28', '#7E57C2'
        ]
      }
    ]
  };


  chartType: ChartType = 'bar';  // 'pie' if want to change
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: { display: true },
      title: { display: true, text: 'Inventory by Category' }
    }
  };

  private service = inject(InventoryService);
  private router = inject(Router);
  private authService = inject(AuthService);

  get isAdmin(): boolean {
    return this.authService.getUserRole() === 'Admin';
  }

  ngOnInit(): void {
    // Poll every 10 seconds
    timer(0, 10000).pipe(
      switchMap(() => this.service.getDashboardSummary())
    ).subscribe(summary => {
      this.totalItems = summary.totalItems;
      this.lowStock = summary.lowStock;
    });

    // Also poll category summary (for chart & cards)
    timer(0, 10000).pipe(
      switchMap(() => this.service.getCategorySummary())
    ).subscribe(data => {
      this.summary = data;
      this.chartData.labels = data.map(d => d.category) as string[];
      this.chartData.datasets[0].data = data.map(d => d.count);
      this.dataLoaded = true;
    });
  }

  goToCategory(cat: { category: string; count: number }) {
    this.router.navigate(['/inventory'], { queryParams: { category: cat.category } });
  }

}

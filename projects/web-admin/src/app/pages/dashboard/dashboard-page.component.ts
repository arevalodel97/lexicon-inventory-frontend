import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DashboardStore } from 'dashboard';

@Component({
  selector: 'lex-admin-dashboard-page',
  standalone: true,
  imports: [
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatProgressBarModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatSelectModule,
    MatFormFieldModule,
    RouterLink,
    TranslateModule,
  ],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
})
export class DashboardPageComponent implements OnInit {
  private readonly store = inject(DashboardStore);

  readonly state = this.store.state;
  readonly timeRange = signal('24h');

  readonly timeRangeOptions = ['24h', '7d', '30d', '90d'];

  readonly displayedColumns: string[] = ['productName', 'sku', 'currentStock', 'minimumStock', 'actions'];

  ngOnInit(): void {
    this.store.loadAll(this.timeRange());
  }

  onTimeRangeChange(value: string): void {
    this.timeRange.set(value);
    this.store.loadSummary(value);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(value);
  }
}

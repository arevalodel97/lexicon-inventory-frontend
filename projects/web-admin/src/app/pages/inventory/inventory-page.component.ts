import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { InventoryStore } from 'inventory';
import { AuthStore } from 'auth';
import { NotificationsService } from 'shared';
import { MovementDialogComponent } from './movement-dialog/movement-dialog.component';

@Component({
  selector: 'lex-admin-inventory-page',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatDialogModule,
    DatePipe,
    CommonModule,
    TranslateModule,
  ],
  templateUrl: './inventory-page.component.html',
  styleUrl: './inventory-page.component.scss',
})
export class InventoryPageComponent {
  private readonly store = inject(InventoryStore);
  private readonly dialog = inject(MatDialog);
  private readonly notifications = inject(NotificationsService);
  readonly authStore = inject(AuthStore);

  readonly list = this.store.list;
  readonly action = this.store.action;

  readonly displayedColumns: string[] = ['productName', 'movementType', 'quantity', 'status', 'referenceNumber', 'createdAt', 'actions'];

  readonly statusFilter = signal('');
  readonly typeFilter = signal('');

  constructor() {
    this.store.loadMovements();
  }

  load(): void {
    this.store.loadMovements({
      status: this.statusFilter() || undefined,
      movementType: this.typeFilter() || undefined,
    });
  }

  onPageChange(event: PageEvent): void {
    this.store.loadMovements({ page: event.pageIndex, size: event.pageSize });
  }

  onSortChange(sort: Sort): void {
    this.store.loadMovements({
      sortBy: sort.active || undefined,
      sortDirection: sort.direction === 'asc' ? 'ASC' : sort.direction === 'desc' ? 'DESC' : undefined,
    });
  }

  openCreateDialog(): void {
    const ref = this.dialog.open(MovementDialogComponent, {
      width: '520px',
      data: null,
    });
    ref.afterClosed().subscribe((result) => {
      if (result) this.load();
    });
  }

  async confirmMovement(id: string): Promise<void> {
    const ok = await this.store.confirmMovement(id);
    if (ok) {
      this.notifications.success('common.OPERATION_SUCCESS');
      this.load();
    } else {
      this.notifications.error('common.OPERATION_ERROR');
    }
  }

  async cancelMovement(id: string): Promise<void> {
    const ok = await this.store.cancelMovement(id);
    if (ok) {
      this.notifications.success('common.OPERATION_SUCCESS');
      this.load();
    } else {
      this.notifications.error('common.OPERATION_ERROR');
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'CONFIRMED': return 'status-confirmed';
      case 'PENDING': return 'status-pending';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  }
}

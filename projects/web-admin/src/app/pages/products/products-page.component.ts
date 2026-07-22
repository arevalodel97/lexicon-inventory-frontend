import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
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
import { CurrencyPipe } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { ProductsStore } from 'products';
import { AuthStore } from 'auth';
import { ConfirmationService, NotificationsService } from 'shared';
import { ProductDialogComponent } from './product-dialog/product-dialog.component';
import type { ProductResponse } from 'api-contracts';

@Component({
  selector: 'lex-admin-products-page',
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
    TranslateModule,
    CurrencyPipe,
  ],
  templateUrl: './products-page.component.html',
  styleUrl: './products-page.component.scss',
})
export class ProductsPageComponent {
  private readonly store = inject(ProductsStore);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmationService);
  private readonly notifications = inject(NotificationsService);
  readonly authStore = inject(AuthStore);

  readonly list = this.store.list;
  readonly displayedColumns: string[] = ['name', 'sku', 'categoryName', 'unitPrice', 'currentStock', 'isActive', 'actions'];

  readonly queryFilter = signal('');

  constructor() {
    this.store.loadProducts();
  }

  load(): void {
    this.store.loadProducts({ query: this.queryFilter() || undefined });
  }

  onPageChange(event: PageEvent): void {
    this.store.loadProducts({ page: event.pageIndex, size: event.pageSize });
  }

  onSortChange(sort: Sort): void {
    this.store.loadProducts({
      sortBy: sort.active || undefined,
      sortDirection: sort.direction === 'asc' ? 'ASC' : sort.direction === 'desc' ? 'DESC' : undefined,
    });
  }

  openCreateDialog(): void {
    const ref = this.dialog.open(ProductDialogComponent, {
      width: '560px',
      data: null,
    });
    ref.afterClosed().subscribe((result) => {
      if (result) this.load();
    });
  }

  openEditDialog(product: ProductResponse): void {
    const ref = this.dialog.open(ProductDialogComponent, {
      width: '560px',
      data: product,
    });
    ref.afterClosed().subscribe((result) => {
      if (result) this.load();
    });
  }

  async deleteProduct(id: string): Promise<void> {
    const confirmed = await this.confirm.confirm();
    if (!confirmed) return;
    const ok = await this.store.deleteProduct(id);
    if (ok) {
      this.notifications.success('common.OPERATION_SUCCESS');
      this.load();
    } else {
      this.notifications.error('common.OPERATION_ERROR');
    }
  }

  async toggleActive(id: string): Promise<void> {
    const ok = await this.store.toggleActive(id);
    if (ok) this.load();
  }

  isLowStock(product: ProductResponse): boolean {
    return product.currentStock <= product.minimumStock;
  }
}

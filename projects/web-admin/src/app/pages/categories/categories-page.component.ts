import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';
import { CategoriesStore } from 'categories';
import { AuthStore } from 'auth';
import { ConfirmationService, NotificationsService } from 'shared';
import { CategoryDialogComponent } from './category-dialog/category-dialog.component';
import type { CategoryResponse } from 'api-contracts';

@Component({
  selector: 'lex-admin-categories-page',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatDialogModule,
    MatMenuModule,
    TranslateModule,
  ],
  templateUrl: './categories-page.component.html',
  styleUrl: './categories-page.component.scss',
})
export class CategoriesPageComponent {
  private readonly store = inject(CategoriesStore);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmationService);
  private readonly notifications = inject(NotificationsService);
  readonly authStore = inject(AuthStore);

  readonly list = this.store.list;
  readonly displayedColumns: string[] = ['name', 'description', 'productCount', 'isActive', 'actions'];

  readonly nameFilter = '';

  constructor() {
    this.store.loadCategories();
  }

  load(): void {
    this.store.loadCategories({ name: this.nameFilter || undefined });
  }

  onPageChange(event: PageEvent): void {
    this.store.loadCategories({ page: event.pageIndex, size: event.pageSize });
  }

  onSortChange(sort: Sort): void {
    this.store.loadCategories({
      sortBy: sort.active || undefined,
      sortDirection: sort.direction === 'asc' ? 'ASC' : sort.direction === 'desc' ? 'DESC' : undefined,
    });
  }

  openCreateDialog(): void {
    const ref = this.dialog.open(CategoryDialogComponent, {
      width: '480px',
      data: null,
    });
    ref.afterClosed().subscribe((result) => {
      if (result) this.load();
    });
  }

  openEditDialog(category: CategoryResponse): void {
    const ref = this.dialog.open(CategoryDialogComponent, {
      width: '480px',
      data: category,
    });
    ref.afterClosed().subscribe((result) => {
      if (result) this.load();
    });
  }

  async deleteCategory(id: string): Promise<void> {
    const confirmed = await this.confirm.confirm({ messageKey: 'categories.DELETE_CONFIRM' });
    if (!confirmed) return;
    const ok = await this.store.deleteCategory(id);
    if (ok) {
      this.notifications.success('common.OPERATION_SUCCESS');
      this.load();
    } else {
      this.notifications.error('common.OPERATION_ERROR');
    }
  }

  async toggleActive(id: string): Promise<void> {
    const ok = await this.store.toggleActive(id);
    if (ok) {
      this.load();
    }
  }
}

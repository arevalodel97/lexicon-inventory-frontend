import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { UsersStore } from 'users';
import { AuthStore } from 'auth';
import { ConfirmationService, NotificationsService } from 'shared';
import { UserDialogComponent } from './user-dialog/user-dialog.component';
import type { UserResponse } from 'api-contracts';

@Component({
  selector: 'lex-admin-users-page',
  standalone: true,
  imports: [
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatDialogModule,
    TranslateModule,
  ],
  templateUrl: './users-page.component.html',
  styleUrl: './users-page.component.scss',
})
export class UsersPageComponent {
  private readonly store = inject(UsersStore);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmationService);
  private readonly notifications = inject(NotificationsService);
  readonly authStore = inject(AuthStore);

  readonly list = this.store.list;
  readonly displayedColumns: string[] = ['username', 'email', 'firstName', 'lastName', 'isActive', 'actions'];

  readonly usernameFilter = signal('');

  constructor() {
    this.store.loadUsers();
  }

  load(): void {
    this.store.loadUsers({ username: this.usernameFilter() || undefined });
  }

  onPageChange(event: PageEvent): void {
    this.store.loadUsers({ page: event.pageIndex, size: event.pageSize });
  }

  onSortChange(sort: Sort): void {
    this.store.loadUsers({
      sortBy: sort.active || undefined,
      sortDirection: sort.direction === 'asc' ? 'ASC' : sort.direction === 'desc' ? 'DESC' : undefined,
    });
  }

  openCreateDialog(): void {
    const ref = this.dialog.open(UserDialogComponent, { width: '520px', data: null });
    ref.afterClosed().subscribe((r) => { if (r) this.load(); });
  }

  openEditDialog(user: UserResponse): void {
    const ref = this.dialog.open(UserDialogComponent, { width: '520px', data: user });
    ref.afterClosed().subscribe((r) => { if (r) this.load(); });
  }

  async deleteUser(id: string): Promise<void> {
    const c = await this.confirm.confirm();
    if (!c) return;
    const ok = await this.store.deleteUser(id);
    if (ok) { this.notifications.success('common.OPERATION_SUCCESS'); this.load(); }
    else this.notifications.error('common.OPERATION_ERROR');
  }

  async toggleActive(id: string): Promise<void> {
    const ok = await this.store.toggleActive(id);
    if (ok) this.load();
  }
}

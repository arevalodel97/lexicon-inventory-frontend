import { Component, inject } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { RolesStore } from 'roles';
import { AuthStore } from 'auth';
import { ConfirmationService, NotificationsService } from 'shared';
import { RoleDialogComponent } from './role-dialog/role-dialog.component';
import type { RoleResponse } from 'api-contracts';

@Component({
  selector: 'lex-admin-roles-page',
  standalone: true,
  imports: [MatTableModule, MatPaginatorModule, MatSortModule, MatButtonModule, MatIconModule, MatProgressBarModule, MatTooltipModule, MatDialogModule, TranslateModule],
  templateUrl: './roles-page.component.html',
  styleUrl: './roles-page.component.scss',
})
export class RolesPageComponent {
  private readonly store = inject(RolesStore);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmationService);
  private readonly notifications = inject(NotificationsService);
  readonly authStore = inject(AuthStore);

  readonly list = this.store.list;
  readonly cols: string[] = ['name', 'description', 'permissions', 'actions'];

  constructor() { this.store.loadRoles(); }

  load(): void { this.store.loadRoles(); }

  onPageChange(e: PageEvent): void { this.store.loadRoles({ page: e.pageIndex, size: e.pageSize }); }
  onSortChange(s: Sort): void { this.store.loadRoles({ sortBy: s.active || undefined, sortDirection: s.direction === 'asc' ? 'ASC' : s.direction === 'desc' ? 'DESC' : undefined }); }

  openCreate(): void { const r = this.dialog.open(RoleDialogComponent, { width: '520px', data: null }); r.afterClosed().subscribe((v) => { if (v) this.load(); }); }
  openEdit(role: RoleResponse): void { const r = this.dialog.open(RoleDialogComponent, { width: '520px', data: role }); r.afterClosed().subscribe((v) => { if (v) this.load(); }); }

  async deleteRole(id: string): Promise<void> {
    if (!await this.confirm.confirm()) return;
    if (await this.store.deleteRole(id)) { this.notifications.success('common.OPERATION_SUCCESS'); this.load(); }
    else this.notifications.error('common.OPERATION_ERROR');
  }
}

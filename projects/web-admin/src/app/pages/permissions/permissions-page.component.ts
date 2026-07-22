import { Component, inject } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { PermissionsStore } from 'permissions';

@Component({
  selector: 'lex-admin-permissions-page',
  standalone: true,
  imports: [MatTableModule, MatPaginatorModule, MatProgressBarModule, MatIconModule, TranslateModule],
  templateUrl: './permissions-page.component.html',
  styleUrl: './permissions-page.component.scss',
})
export class PermissionsPageComponent {
  private readonly store = inject(PermissionsStore);
  readonly list = this.store.list;
  readonly cols: string[] = ['name', 'description'];

  constructor() { this.store.loadPermissions(); }

  onPageChange(e: PageEvent): void { this.store.loadPermissions({ page: e.pageIndex, size: e.pageSize }); }
}

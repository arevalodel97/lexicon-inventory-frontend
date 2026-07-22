import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TranslateModule } from '@ngx-translate/core';
import { RolesStore } from 'roles';
import { PermissionsStore } from 'permissions';
import type { RoleResponse, PermissionResponse } from 'api-contracts';

@Component({
  selector: 'lex-admin-role-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatProgressBarModule, TranslateModule],
  templateUrl: './role-dialog.component.html',
})
export class RoleDialogComponent implements OnInit {
  private readonly store = inject(RolesStore);
  private readonly permStore = inject(PermissionsStore);
  private readonly dialogRef = inject(MatDialogRef<RoleDialogComponent>);
  readonly data = inject<RoleResponse | null>(MAT_DIALOG_DATA);

  readonly isEditing = this.data !== null;
  readonly isSubmitting = signal(false);
  readonly permissions = signal<PermissionResponse[]>([]);

  readonly name = signal(this.data?.name ?? '');
  readonly description = signal(this.data?.description ?? '');
  readonly permissionIds = signal<string[]>(this.data?.permissions.map((p) => p.publicId) ?? []);

  ngOnInit(): void {
    this.permStore.loadAllPermissions().then(() => {
      const data = this.permStore.list()?.data?.data;
      if (data) this.permissions.set(data);
    });
  }

  async submit(): Promise<void> {
    this.isSubmitting.set(true);
    let result: RoleResponse | null;
    if (this.isEditing && this.data) {
      result = await this.store.updateRole(this.data.publicId, { description: this.description() || undefined, permissionPublicIds: this.permissionIds() });
    } else {
      result = await this.store.createRole({ name: this.name(), description: this.description() || undefined, permissionPublicIds: this.permissionIds() });
    }
    this.isSubmitting.set(false);
    if (result) this.dialogRef.close(true);
  }
}

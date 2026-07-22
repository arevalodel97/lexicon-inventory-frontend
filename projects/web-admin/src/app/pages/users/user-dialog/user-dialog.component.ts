import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TranslateModule } from '@ngx-translate/core';
import { UsersStore } from 'users';
import { RolesStore } from 'roles';
import type { UserResponse, CreateUserRequest, UpdateUserRequest, RoleResponse } from 'api-contracts';

@Component({
  selector: 'lex-admin-user-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatProgressBarModule, TranslateModule],
  templateUrl: './user-dialog.component.html',
})
export class UserDialogComponent implements OnInit {
  private readonly store = inject(UsersStore);
  private readonly rolesStore = inject(RolesStore);
  private readonly dialogRef = inject(MatDialogRef<UserDialogComponent>);
  readonly data = inject<UserResponse | null>(MAT_DIALOG_DATA);

  readonly isEditing = this.data !== null;
  readonly isSubmitting = signal(false);
  readonly roles = signal<RoleResponse[]>([]);

  readonly username = signal(this.data?.username ?? '');
  readonly email = signal(this.data?.email ?? '');
  readonly password = signal('');
  readonly firstName = signal(this.data?.firstName ?? '');
  readonly lastName = signal(this.data?.lastName ?? '');
  readonly rolePublicIds = signal<string[]>(this.data?.roles.map((r) => r.publicId) ?? []);

  ngOnInit(): void {
    this.rolesStore.loadAllRoles().then(() => {
      const data = this.rolesStore.list()?.data?.data;
      if (data) this.roles.set(data);
    });
  }

  async submit(): Promise<void> {
    this.isSubmitting.set(true);
    let result: UserResponse | null;

    if (this.isEditing && this.data) {
      const req: UpdateUserRequest = { firstName: this.firstName(), lastName: this.lastName(), email: this.email() };
      result = await this.store.updateUser(this.data.publicId, req);
      if (result && this.rolePublicIds().length) {
        await this.store.assignRoles(this.data.publicId, this.rolePublicIds());
      }
    } else {
      const req: CreateUserRequest = {
        username: this.username(), email: this.email(), password: this.password(),
        firstName: this.firstName(), lastName: this.lastName(), rolePublicIds: this.rolePublicIds(),
      };
      result = await this.store.createUser(req);
    }

    this.isSubmitting.set(false);
    if (result) this.dialogRef.close(true);
  }

  isFormValid(): boolean {
    if (this.isEditing) return !!(this.firstName() && this.lastName() && this.email() && this.rolePublicIds().length);
    return !!(this.username() && this.email() && this.password() && this.firstName() && this.lastName() && this.rolePublicIds().length);
  }
}

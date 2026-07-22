import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TranslateModule } from '@ngx-translate/core';
import { CategoriesStore } from 'categories';
import type { CategoryResponse, CreateCategoryRequest, UpdateCategoryRequest } from 'api-contracts';

@Component({
  selector: 'lex-admin-category-dialog',
  standalone: true,
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressBarModule,
    TranslateModule,
  ],
  templateUrl: './category-dialog.component.html',
})
export class CategoryDialogComponent {
  private readonly store = inject(CategoriesStore);
  private readonly dialogRef = inject(MatDialogRef<CategoryDialogComponent>);
  readonly data = inject<CategoryResponse | null>(MAT_DIALOG_DATA);

  readonly isEditing = this.data !== null;
  readonly isSubmitting = signal(false);
  readonly name = signal(this.data?.name ?? '');
  readonly description = signal(this.data?.description ?? '');

  async submit(): Promise<void> {
    if (!this.name() || !this.description()) return;

    this.isSubmitting.set(true);

    let result: CategoryResponse | null;

    if (this.isEditing && this.data) {
      const request: UpdateCategoryRequest = {
        name: this.name(),
        description: this.description(),
      };
      result = await this.store.updateCategory(this.data.publicId, request);
    } else {
      const request: CreateCategoryRequest = {
        name: this.name(),
        description: this.description(),
      };
      result = await this.store.createCategory(request);
    }

    this.isSubmitting.set(false);

    if (result) {
      this.dialogRef.close(true);
    }
  }
}

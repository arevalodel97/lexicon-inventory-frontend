import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TranslateModule } from '@ngx-translate/core';
import { ProductsStore } from 'products';
import { CategoriesStore } from 'categories';
import type { ProductResponse, CreateProductRequest, UpdateProductRequest, CategoryResponse } from 'api-contracts';

@Component({
  selector: 'lex-admin-product-dialog',
  standalone: true,
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressBarModule,
    TranslateModule,
  ],
  templateUrl: './product-dialog.component.html',
})
export class ProductDialogComponent implements OnInit {
  private readonly store = inject(ProductsStore);
  private readonly categoriesStore = inject(CategoriesStore);
  private readonly dialogRef = inject(MatDialogRef<ProductDialogComponent>);
  readonly data = inject<ProductResponse | null>(MAT_DIALOG_DATA);

  readonly isEditing = this.data !== null;
  readonly isSubmitting = signal(false);
  readonly categories = signal<CategoryResponse[]>([]);

  readonly name = signal(this.data?.name ?? '');
  readonly sku = signal(this.data?.sku ?? '');
  readonly barcode = signal(this.data?.barcode ?? '');
  readonly description = signal(this.data?.description ?? '');
  readonly categoryPublicId = signal(this.data?.categoryPublicId ?? '');
  readonly unitOfMeasure = signal(this.data?.unitOfMeasure ?? 'UNITS');
  readonly unitPrice = signal(this.data?.unitPrice ?? 0);
  readonly minimumStock = signal(this.data?.minimumStock ?? 5);

  ngOnInit(): void {
    this.categoriesStore.loadAllCategories().then(() => {
      const data = this.categoriesStore.list()?.data?.data;
      if (data) this.categories.set(data);
    });
  }

  async submit(): Promise<void> {
    if (!this.name() || !this.barcode() || !this.description() || !this.categoryPublicId() || !this.unitPrice() || !this.minimumStock()) return;
    if (!this.isEditing && !this.sku()) return;

    this.isSubmitting.set(true);

    let result: ProductResponse | null;

    if (this.isEditing && this.data) {
      const request: UpdateProductRequest = {
        name: this.name(),
        barcode: this.barcode(),
        description: this.description(),
        categoryPublicId: this.categoryPublicId(),
        unitOfMeasure: this.unitOfMeasure(),
        unitPrice: this.unitPrice(),
        minimumStock: this.minimumStock(),
      };
      result = await this.store.updateProduct(this.data.publicId, request);
    } else {
      const request: CreateProductRequest = {
        name: this.name(),
        sku: this.sku(),
        barcode: this.barcode(),
        description: this.description(),
        categoryPublicId: this.categoryPublicId(),
        unitOfMeasure: this.unitOfMeasure(),
        unitPrice: this.unitPrice(),
        minimumStock: this.minimumStock(),
      };
      result = await this.store.createProduct(request);
    }

    this.isSubmitting.set(false);
    if (result) this.dialogRef.close(true);
  }
}

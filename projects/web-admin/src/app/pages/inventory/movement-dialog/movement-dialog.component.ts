import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TranslateModule } from '@ngx-translate/core';
import { InventoryStore } from 'inventory';
import { ProductsStore } from 'products';
import type { ProductResponse, CreateInventoryMovementRequest, InventoryMovementType } from 'api-contracts';

@Component({
  selector: 'lex-admin-movement-dialog',
  standalone: true,
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    TranslateModule,
    CurrencyPipe,
  ],
  templateUrl: './movement-dialog.component.html',
  styles: `
    .price-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0 0.25rem;
    }
    .price-label {
      color: var(--mat-sys-on-surface-variant, rgba(0, 0, 0, 0.6));
      font-size: 0.875rem;
    }
    .price-value {
      font-weight: 500;
    }
    .override-checkbox {
      margin-bottom: 0.5rem;
    }
  `
})
export class MovementDialogComponent implements OnInit {
  private readonly store = inject(InventoryStore);
  private readonly productsStore = inject(ProductsStore);
  private readonly dialogRef = inject(MatDialogRef<MovementDialogComponent>);

  readonly isSubmitting = signal(false);
  readonly products = signal<ProductResponse[]>([]);

  readonly productPublicId = signal('');
  readonly movementType = signal<InventoryMovementType>('INBOUND');
  readonly quantity = signal(0);
  readonly overridePrice = signal(false);
  readonly unitPrice = signal(0);
  readonly referenceNumber = signal('');
  readonly notes = signal('');

  readonly selectedProduct = computed(() =>
    this.products().find((p) => p.publicId === this.productPublicId()) ?? null
  );

  readonly movementTypes: InventoryMovementType[] = ['INBOUND', 'OUTBOUND', 'RETURN'];

  ngOnInit(): void {
    this.productsStore.loadProducts({ size: 100 }).then(() => {
      const data = this.productsStore.list()?.data?.data;
      if (data) this.products.set(data.filter((p) => p.isActive));
    });
  }

  async submit(): Promise<void> {
    if (!this.productPublicId() || this.quantity() <= 0 || !this.referenceNumber() || !this.notes()) return;

    this.isSubmitting.set(true);

    const request: CreateInventoryMovementRequest = {
      productPublicId: this.productPublicId(),
      movementType: this.movementType(),
      quantity: this.quantity(),
      referenceNumber: this.referenceNumber(),
      notes: this.notes(),
    };
    if (this.overridePrice()) {
      request.unitPrice = this.unitPrice();
    }

    const result = await this.store.createMovement(request);

    this.isSubmitting.set(false);

    if (result) {
      this.dialogRef.close(true);
    }
  }
}

import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonItem, IonInput, IonSelect, IonSelectOption, IonTextarea, IonSpinner, IonText, IonCheckbox, IonLabel, IonNote } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, saveOutline } from 'ionicons/icons';
import { TranslateModule } from '@ngx-translate/core';
import { InventoryStore } from 'inventory';
import { ProductsStore } from 'products';
import type { ProductResponse, CreateInventoryMovementRequest, InventoryMovementType } from 'api-contracts';

@Component({
  selector: 'lex-mobile-movement-form-page',
  standalone: true,
  imports: [RouterLink, FormsModule, CurrencyPipe, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonItem, IonInput, IonSelect, IonSelectOption, IonTextarea, IonSpinner, IonText, IonCheckbox, IonLabel, IonNote, TranslateModule],
  templateUrl: './movement-form-page.component.html',
  styleUrl: './movement-form-page.component.scss',
})
export class MovementFormPageComponent implements OnInit {
  private readonly store = inject(InventoryStore);
  private readonly productsStore = inject(ProductsStore);
  private readonly router = inject(Router);

  readonly products = signal<ProductResponse[]>([]);
  readonly productPublicId = signal('');
  readonly movementType = signal<InventoryMovementType>('INBOUND');
  readonly quantity = signal(0);
  readonly overridePrice = signal(false);
  readonly unitPrice = signal(0);
  readonly referenceNumber = signal('');
  readonly notes = signal('');
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly selectedProduct = computed(() =>
    this.products().find((p) => p.publicId === this.productPublicId()) ?? null
  );

  readonly movementTypes: InventoryMovementType[] = ['INBOUND', 'OUTBOUND', 'RETURN'];

  constructor() {
    addIcons({ arrowBackOutline, saveOutline });
  }

  ngOnInit(): void {
    this.productsStore.loadProducts({ size: 100 }).then(() => {
      const data = this.productsStore.list()?.data?.data;
      if (data) this.products.set(data.filter((p) => p.isActive));
    });
  }

  async submit(): Promise<void> {
    if (!this.productPublicId() || this.quantity() <= 0) return;
    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const req: CreateInventoryMovementRequest = {
      productPublicId: this.productPublicId(),
      movementType: this.movementType(),
      quantity: this.quantity(),
      referenceNumber: this.referenceNumber() || undefined,
      notes: this.notes() || undefined,
    };
    if (this.overridePrice()) {
      req.unitPrice = this.unitPrice();
    }

    const result = await this.store.createMovement(req);
    this.isSubmitting.set(false);

    if (result) {
      this.successMessage.set('common.OPERATION_SUCCESS');
      setTimeout(() => this.router.navigate(['/home']), 1500);
    } else {
      this.errorMessage.set('common.OPERATION_ERROR');
    }
  }
}

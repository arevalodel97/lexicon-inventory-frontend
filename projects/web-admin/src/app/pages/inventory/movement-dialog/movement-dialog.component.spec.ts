import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MovementDialogComponent } from './movement-dialog.component';
import { InventoryStore } from 'inventory';
import { ProductsStore } from 'products';
import type { ProductResponse } from 'api-contracts';

describe('MovementDialogComponent', () => {
  let component: MovementDialogComponent;
  let fixture: ComponentFixture<MovementDialogComponent>;
  let inventoryStore: Partial<InventoryStore>;
  let productsStore: Partial<ProductsStore>;
  let dialogRef: Partial<MatDialogRef<MovementDialogComponent>>;

  const mockProduct: ProductResponse = {
    publicId: 'prod-1',
    name: 'Test Product',
    sku: 'SKU-001',
    barcode: '123456789',
    description: 'A test product',
    categoryPublicId: 'cat-1',
    categoryName: 'Test Category',
    unitOfMeasure: 'EA',
    unitPrice: 10.0,
    isActive: true,
    minimumStock: 5,
    currentStock: 20,
    createdAt: '2025-01-01T00:00:00Z',
  };

  const mockProductsList = () => ({
    data: {
      status: 'success',
      data: [mockProduct],
      error: null,
    },
    pagination: {
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
      first: true,
      last: true,
    },
    filters: {},
  });

  beforeEach(async () => {
    inventoryStore = {
      createMovement: vi.fn().mockResolvedValue({}),
    };

    productsStore = {
      list: mockProductsList as any,
      loadProducts: vi.fn().mockResolvedValue(undefined),
    };

    dialogRef = {
      close: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [MovementDialogComponent],
      providers: [
        provideTranslateService(),
        provideNoopAnimations(),
        { provide: InventoryStore, useValue: inventoryStore },
        { provide: ProductsStore, useValue: productsStore },
        { provide: MatDialogRef, useValue: dialogRef },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MovementDialogComponent);
    component = fixture.componentInstance;
  });

  describe('creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should load products on init', async () => {
      await component.ngOnInit();

      expect(productsStore.loadProducts).toHaveBeenCalledWith({ size: 100 });
    });
  });

  describe('movementTypes', () => {
    it('should contain INBOUND, OUTBOUND, RETURN', () => {
      expect(component.movementTypes).toEqual(['INBOUND', 'OUTBOUND', 'RETURN']);
    });
  });

  describe('selectedProduct', () => {
    it('should return null when no product matches', () => {
      component.productPublicId.set('nonexistent');
      expect(component.selectedProduct()).toBeNull();
    });

    it('should return the matching product', () => {
      component.products.set([mockProduct]);
      component.productPublicId.set('prod-1');
      expect(component.selectedProduct()).toEqual(mockProduct);
    });
  });

  describe('submit', () => {
    it('should not submit when productPublicId is empty', async () => {
      component.productPublicId.set('');
      component.quantity.set(5);
      component.referenceNumber.set('REF-001');
      component.notes.set('Notes');

      await component.submit();

      expect(inventoryStore.createMovement).not.toHaveBeenCalled();
    });

    it('should not submit when quantity is zero', async () => {
      component.productPublicId.set('prod-1');
      component.quantity.set(0);
      component.referenceNumber.set('REF-001');
      component.notes.set('Notes');

      await component.submit();

      expect(inventoryStore.createMovement).not.toHaveBeenCalled();
    });

    it('should not submit when quantity is negative', async () => {
      component.productPublicId.set('prod-1');
      component.quantity.set(-1);
      component.referenceNumber.set('REF-001');
      component.notes.set('Notes');

      await component.submit();

      expect(inventoryStore.createMovement).not.toHaveBeenCalled();
    });

    it('should not submit when referenceNumber is empty', async () => {
      component.productPublicId.set('prod-1');
      component.quantity.set(5);
      component.referenceNumber.set('');
      component.notes.set('Notes');

      await component.submit();

      expect(inventoryStore.createMovement).not.toHaveBeenCalled();
    });

    it('should not submit when notes is empty', async () => {
      component.productPublicId.set('prod-1');
      component.quantity.set(5);
      component.referenceNumber.set('REF-001');
      component.notes.set('');

      await component.submit();

      expect(inventoryStore.createMovement).not.toHaveBeenCalled();
    });

    it('should create movement without override price', async () => {
      component.productPublicId.set('prod-1');
      component.movementType.set('INBOUND');
      component.quantity.set(5);
      component.referenceNumber.set('REF-001');
      component.notes.set('Test notes');

      await component.submit();

      expect(inventoryStore.createMovement).toHaveBeenCalledWith({
        productPublicId: 'prod-1',
        movementType: 'INBOUND',
        quantity: 5,
        referenceNumber: 'REF-001',
        notes: 'Test notes',
      });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should create movement with override price', async () => {
      component.productPublicId.set('prod-1');
      component.movementType.set('OUTBOUND');
      component.quantity.set(3);
      component.overridePrice.set(true);
      component.unitPrice.set(99);
      component.referenceNumber.set('REF-002');
      component.notes.set('Override test');

      await component.submit();

      expect(inventoryStore.createMovement).toHaveBeenCalledWith({
        productPublicId: 'prod-1',
        movementType: 'OUTBOUND',
        quantity: 3,
        unitPrice: 99,
        referenceNumber: 'REF-002',
        notes: 'Override test',
      });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should not close dialog when createMovement returns null', async () => {
      (inventoryStore.createMovement as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      component.productPublicId.set('prod-1');
      component.quantity.set(5);
      component.referenceNumber.set('REF-001');
      component.notes.set('Notes');

      await component.submit();

      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('should set isSubmitting during submission', async () => {
      (inventoryStore.createMovement as ReturnType<typeof vi.fn>).mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve({}), 10);
          }),
      );

      component.productPublicId.set('prod-1');
      component.quantity.set(5);
      component.referenceNumber.set('REF-001');
      component.notes.set('Notes');

      const promise = component.submit();
      expect(component.isSubmitting()).toBe(true);

      await promise;
      expect(component.isSubmitting()).toBe(false);
    });
  });
});

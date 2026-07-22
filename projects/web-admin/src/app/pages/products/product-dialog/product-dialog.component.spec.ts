import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import type { ProductResponse, CategoryResponse } from 'api-contracts';
import { ProductDialogComponent } from './product-dialog.component';
import { ProductsStore } from 'products';
import { CategoriesStore } from 'categories';

const mockProduct: ProductResponse = {
  publicId: 'p1',
  name: 'Test Product',
  sku: 'SKU-001',
  barcode: '12345',
  description: 'A test product',
  categoryPublicId: 'c1',
  categoryName: 'Test Category',
  unitOfMeasure: 'UNITS',
  unitPrice: 100,
  isActive: true,
  minimumStock: 5,
  currentStock: 10,
  createdAt: '2025-01-01T00:00:00Z',
};

const mockCategory: CategoryResponse = {
  publicId: 'c1',
  name: 'Test Category',
  description: 'Category desc',
  isActive: true,
  productCount: 3,
};

describe('ProductDialogComponent', () => {
  describe('create mode', () => {
    let component: ProductDialogComponent;
    let mockProductsStore: Partial<ProductsStore>;
    let mockCategoriesStore: Partial<CategoriesStore>;
    let mockDialogRef: { close: ReturnType<typeof vi.fn> };

    beforeEach(async () => {
      mockProductsStore = {
        createProduct: vi.fn().mockResolvedValue(mockProduct),
        updateProduct: vi.fn().mockResolvedValue(mockProduct),
      };

      const categoriesSignal = signal([mockCategory]);

      mockCategoriesStore = {
        loadAllCategories: vi.fn().mockImplementation(() => {
          categoriesSignal.set([mockCategory]);
          return Promise.resolve();
        }),
        list: vi.fn().mockReturnValue({
          data: { status: 'success' as const, data: [mockCategory], error: null },
        }),
      } as any;

      mockDialogRef = { close: vi.fn() };

      await TestBed.configureTestingModule({
        imports: [ProductDialogComponent],
        providers: [
          provideTranslateService(),
          { provide: ProductsStore, useValue: mockProductsStore },
          { provide: CategoriesStore, useValue: mockCategoriesStore },
          { provide: MatDialogRef, useValue: mockDialogRef },
          { provide: MAT_DIALOG_DATA, useValue: null },
        ],
      }).compileComponents();

      const fixture = TestBed.createComponent(ProductDialogComponent);
      component = fixture.componentInstance;
      await fixture.whenStable();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have isEditing as false', () => {
      expect(component.isEditing).toBeFalsy();
    });

    it('should load categories on init', () => {
      expect(mockCategoriesStore.loadAllCategories).toHaveBeenCalled();
    });

    it('should pre-fill form with empty default values', () => {
      expect(component.name()).toBe('');
      expect(component.sku()).toBe('');
      expect(component.barcode()).toBe('');
      expect(component.description()).toBe('');
      expect(component.categoryPublicId()).toBe('');
      expect(component.unitOfMeasure()).toBe('UNITS');
      expect(component.unitPrice()).toBe(0);
      expect(component.minimumStock()).toBe(5);
    });

    it('should not submit when SKU is empty in create mode', async () => {
      component.name.set('Product A');
      component.barcode.set('BAR');
      component.description.set('desc');
      component.categoryPublicId.set('c1');
      component.unitPrice.set(10);
      component.minimumStock.set(5);
      component.sku.set('');

      await component.submit();

      expect(component.isSubmitting()).toBeFalsy();
      expect(mockProductsStore.createProduct).not.toHaveBeenCalled();
    });

    it('should submit create when all required fields are filled', async () => {
      component.name.set('Product A');
      component.sku.set('SKU-NEW');
      component.barcode.set('BAR');
      component.description.set('desc');
      component.categoryPublicId.set('c1');
      component.unitPrice.set(10);
      component.minimumStock.set(5);

      await component.submit();

      expect(mockProductsStore.createProduct).toHaveBeenCalledWith({
        name: 'Product A',
        sku: 'SKU-NEW',
        barcode: 'BAR',
        description: 'desc',
        categoryPublicId: 'c1',
        unitOfMeasure: 'UNITS',
        unitPrice: 10,
        minimumStock: 5,
      });
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });
  });

  describe('edit mode', () => {
    let component: ProductDialogComponent;
    let mockProductsStore: Partial<ProductsStore>;
    let mockCategoriesStore: Partial<CategoriesStore>;
    let mockDialogRef: { close: ReturnType<typeof vi.fn> };

    beforeEach(async () => {
      mockProductsStore = {
        createProduct: vi.fn().mockResolvedValue(mockProduct),
        updateProduct: vi.fn().mockResolvedValue(mockProduct),
      };

      mockCategoriesStore = {
        loadAllCategories: vi.fn().mockResolvedValue(undefined),
        list: vi.fn().mockReturnValue({
          data: { data: [mockCategory] },
        }),
      } as any;

      mockDialogRef = { close: vi.fn() };

      await TestBed.configureTestingModule({
        imports: [ProductDialogComponent],
        providers: [
          provideTranslateService(),
          { provide: ProductsStore, useValue: mockProductsStore },
          { provide: CategoriesStore, useValue: mockCategoriesStore },
          { provide: MatDialogRef, useValue: mockDialogRef },
          { provide: MAT_DIALOG_DATA, useValue: mockProduct },
        ],
      }).compileComponents();

      const fixture = TestBed.createComponent(ProductDialogComponent);
      component = fixture.componentInstance;
      await fixture.whenStable();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have isEditing as true', () => {
      expect(component.isEditing).toBeTruthy();
    });

    it('should pre-fill form with product data', () => {
      expect(component.name()).toBe('Test Product');
      expect(component.sku()).toBe('SKU-001');
      expect(component.barcode()).toBe('12345');
      expect(component.description()).toBe('A test product');
      expect(component.categoryPublicId()).toBe('c1');
      expect(component.unitPrice()).toBe(100);
      expect(component.minimumStock()).toBe(5);
    });

    it('should submit update when required fields are filled', async () => {
      component.name.set('Updated Product');

      await component.submit();

      expect(mockProductsStore.updateProduct).toHaveBeenCalledWith('p1', {
        name: 'Updated Product',
        barcode: '12345',
        description: 'A test product',
        categoryPublicId: 'c1',
        unitOfMeasure: 'UNITS',
        unitPrice: 100,
        minimumStock: 5,
      });
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });
  });
});

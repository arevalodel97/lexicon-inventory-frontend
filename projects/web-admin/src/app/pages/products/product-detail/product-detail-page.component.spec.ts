import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import type { ProductResponse } from 'api-contracts';
import { ProductDetailPageComponent } from './product-detail-page.component';
import { ProductsStore } from 'products';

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

describe('ProductDetailPageComponent', () => {
  let component: ProductDetailPageComponent;
  let mockProductsStore: Partial<ProductsStore>;
  let mockActivatedRoute: { snapshot: { paramMap: { get: ReturnType<typeof vi.fn> } } };
  let detailSignal: ReturnType<typeof signal<{ data: { status: string; data: ProductResponse | null; error: string | null } }>>;

  beforeEach(async () => {
    detailSignal = signal({
      data: { status: 'success', data: mockProduct, error: null },
    });

    mockProductsStore = {
      loadProduct: vi.fn().mockResolvedValue(undefined),
      detail: detailSignal.asReadonly() as any,
    };

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: vi.fn().mockReturnValue('product-1'),
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [ProductDetailPageComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: ProductsStore, useValue: mockProductsStore },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ProductDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load product on init using route param id', () => {
    expect(mockActivatedRoute.snapshot.paramMap.get).toHaveBeenCalledWith('id');
    expect(mockProductsStore.loadProduct).toHaveBeenCalledWith('product-1');
  });

  describe('isLowStock', () => {
    it('should return true when currentStock <= minimumStock', () => {
      detailSignal.set({
        data: {
          status: 'success',
          data: { ...mockProduct, currentStock: 2, minimumStock: 5 },
          error: null,
        },
      });
      expect(component.isLowStock()).toBeTruthy();
    });

    it('should return false when currentStock > minimumStock', () => {
      detailSignal.set({
        data: {
          status: 'success',
          data: { ...mockProduct, currentStock: 10, minimumStock: 5 },
          error: null,
        },
      });
      expect(component.isLowStock()).toBeFalsy();
    });

    it('should return false when product data is null', () => {
      detailSignal.set({
        data: { status: 'error', data: null, error: 'Not found' },
      });
      expect(component.isLowStock()).toBeFalsy();
    });
  });
});

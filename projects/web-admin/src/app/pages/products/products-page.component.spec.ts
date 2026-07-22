import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { signal as createSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import type { ProductResponse } from 'api-contracts';
import { ProductsPageComponent } from './products-page.component';
import { ProductsStore } from 'products';
import { AuthStore } from 'auth';
import { ConfirmationService, NotificationsService } from 'shared';
import type { Sort } from '@angular/material/sort';
import type { PageEvent } from '@angular/material/paginator';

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

describe('ProductsPageComponent', () => {
  let component: ProductsPageComponent;
  let mockProductsStore: Partial<ProductsStore>;
  let mockDialog: { open: ReturnType<typeof vi.fn> };
  let mockConfirm: { confirm: ReturnType<typeof vi.fn> };
  let mockNotifications: { success: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn> };
  let mockAuthStore: Partial<AuthStore>;

  beforeEach(async () => {
    const listSignal = createSignal({
      data: { status: 'success' as const, data: [mockProduct], error: null },
      pagination: { page: 0, size: 20, totalElements: 1, totalPages: 1, first: true, last: true },
      filters: {},
    });

    mockProductsStore = {
      loadProducts: vi.fn().mockResolvedValue(undefined),
      deleteProduct: vi.fn().mockResolvedValue(true),
      toggleActive: vi.fn().mockResolvedValue(true),
      list: listSignal.asReadonly(),
    };

    mockDialog = { open: vi.fn() };
    mockConfirm = { confirm: vi.fn() };
    mockNotifications = { success: vi.fn(), error: vi.fn() };
    mockAuthStore = { hasPermission: vi.fn().mockReturnValue(true) };

    await TestBed.configureTestingModule({
      imports: [ProductsPageComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: ProductsStore, useValue: mockProductsStore },
        { provide: ConfirmationService, useValue: mockConfirm },
        { provide: NotificationsService, useValue: mockNotifications },
        { provide: AuthStore, useValue: mockAuthStore },
      ],
    }).compileComponents();

    TestBed.overrideProvider(MatDialog, { useValue: mockDialog });

    const fixture = TestBed.createComponent(ProductsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call loadProducts on construction', () => {
    expect(mockProductsStore.loadProducts).toHaveBeenCalledTimes(1);
  });

  it('should have correct displayed columns', () => {
    expect(component.displayedColumns).toEqual([
      'name', 'sku', 'categoryName', 'unitPrice', 'currentStock', 'isActive', 'actions',
    ]);
  });

  describe('isLowStock', () => {
    it('should return true when currentStock <= minimumStock', () => {
      const p = { ...mockProduct, currentStock: 3, minimumStock: 5 };
      expect(component.isLowStock(p)).toBeTruthy();
    });

    it('should return false when currentStock > minimumStock', () => {
      const p = { ...mockProduct, currentStock: 10, minimumStock: 5 };
      expect(component.isLowStock(p)).toBeFalsy();
    });
  });

  describe('deleteProduct', () => {
    it('should call store.deleteProduct after confirmation', async () => {
      mockConfirm.confirm.mockResolvedValue(true);
      await component.deleteProduct('p1');
      expect(mockConfirm.confirm).toHaveBeenCalled();
      expect(mockProductsStore.deleteProduct).toHaveBeenCalledWith('p1');
      expect(mockNotifications.success).toHaveBeenCalledWith('common.OPERATION_SUCCESS');
      expect(mockProductsStore.loadProducts).toHaveBeenCalledTimes(2);
    });

    it('should not delete when confirmation is rejected', async () => {
      mockConfirm.confirm.mockResolvedValue(false);
      await component.deleteProduct('p1');
      expect(mockProductsStore.deleteProduct).not.toHaveBeenCalled();
    });

    it('should show error notification when delete fails', async () => {
      mockConfirm.confirm.mockResolvedValue(true);
      (mockProductsStore.deleteProduct as ReturnType<typeof vi.fn>).mockResolvedValue(false);
      await component.deleteProduct('p1');
      expect(mockNotifications.error).toHaveBeenCalledWith('common.OPERATION_ERROR');
    });
  });

  describe('toggleActive', () => {
    it('should call store.toggleActive with the given id', async () => {
      await component.toggleActive('p1');
      expect(mockProductsStore.toggleActive).toHaveBeenCalledWith('p1');
    });

    it('should reload products after successful toggle', async () => {
      (mockProductsStore.toggleActive as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      await component.toggleActive('p1');
      expect(mockProductsStore.loadProducts).toHaveBeenCalledTimes(2);
    });
  });

  describe('query filter', () => {
    it('should pass query filter to loadProducts', () => {
      component.queryFilter.set('test');
      component.load();
      expect(mockProductsStore.loadProducts).toHaveBeenCalledWith({ query: 'test' });
    });

    it('should pass undefined query when filter is empty', () => {
      component.queryFilter.set('');
      component.load();
      expect(mockProductsStore.loadProducts).toHaveBeenCalledWith({ query: undefined });
    });
  });

  describe('onPageChange', () => {
    it('should call loadProducts with page and size', () => {
      const event: PageEvent = { pageIndex: 2, pageSize: 10, length: 100, previousPageIndex: 1 };
      component.onPageChange(event);
      expect(mockProductsStore.loadProducts).toHaveBeenCalledWith({ page: 2, size: 10 });
    });
  });

  describe('onSortChange', () => {
    it('should call loadProducts with ascending sort params', () => {
      const sort: Sort = { active: 'name', direction: 'asc' };
      component.onSortChange(sort);
      expect(mockProductsStore.loadProducts).toHaveBeenCalledWith({ sortBy: 'name', sortDirection: 'ASC' });
    });

    it('should call loadProducts with descending sort params', () => {
      const sort: Sort = { active: 'createdAt', direction: 'desc' };
      component.onSortChange(sort);
      expect(mockProductsStore.loadProducts).toHaveBeenCalledWith({ sortBy: 'createdAt', sortDirection: 'DESC' });
    });

    it('should call loadProducts with undefined direction when none', () => {
      const sort: Sort = { active: '', direction: '' };
      component.onSortChange(sort);
      expect(mockProductsStore.loadProducts).toHaveBeenCalledWith({ sortBy: undefined, sortDirection: undefined });
    });
  });

  describe('dialog', () => {
    it('should open create dialog with null data', () => {
      const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(true)) };
      mockDialog.open.mockReturnValue(dialogRef);
      component.openCreateDialog();
      expect(mockDialog.open).toHaveBeenCalled();
      const callArgs = (mockDialog.open as ReturnType<typeof vi.fn>).mock.calls[0];
      expect(callArgs[1]).toEqual({ width: '560px', data: null });
    });

    it('should reload after dialog closes with result', () => {
      const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(true)) };
      mockDialog.open.mockReturnValue(dialogRef);
      component.openCreateDialog();
      expect(mockProductsStore.loadProducts).toHaveBeenCalledTimes(2);
    });

    it('should not reload when dialog closes without result', () => {
      const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(false)) };
      mockDialog.open.mockReturnValue(dialogRef);
      component.openCreateDialog();
      expect(mockProductsStore.loadProducts).toHaveBeenCalledTimes(1);
    });

    it('should open edit dialog with product data', () => {
      const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(false)) };
      mockDialog.open.mockReturnValue(dialogRef);
      component.openEditDialog(mockProduct);
      const callArgs = (mockDialog.open as ReturnType<typeof vi.fn>).mock.calls[0];
      expect(callArgs[1]).toEqual({ width: '560px', data: mockProduct });
    });
  });
});

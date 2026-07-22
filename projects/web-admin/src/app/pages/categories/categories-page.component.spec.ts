import { provideTranslateService } from '@ngx-translate/core';
import { vi, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { of } from 'rxjs';
import { CategoriesStore } from 'categories';
import { AuthStore } from 'auth';
import { ConfirmationService, NotificationsService } from 'shared';
import { CategoriesPageComponent } from './categories-page.component';
import { CategoryDialogComponent } from './category-dialog/category-dialog.component';

describe('CategoriesPageComponent', () => {
  

  const mockCategoriesStore = {
    list: () => ({
      data: { loading: false, error: null, value: [] },
      pagination: { page: 0, size: 10, totalElements: 0, totalPages: 0 },
      filters: {},
    }),
    loadCategories: vi.fn(),
    deleteCategory: vi.fn(),
    toggleActive: vi.fn(),
  };

  const mockConfirm = {
    confirm: vi.fn(),
  };

  const mockNotifications = {
    success: vi.fn(),
    error: vi.fn(),
  };

  const mockAuthStore = {
    hasPermission: vi.fn().mockReturnValue(true),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoriesPageComponent],
      providers: [
        provideTranslateService(),
        { provide: CategoriesStore, useValue: mockCategoriesStore },
        { provide: ConfirmationService, useValue: mockConfirm },
        { provide: NotificationsService, useValue: mockNotifications },
        { provide: AuthStore, useValue: mockAuthStore },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should load categories on construction', () => {
    TestBed.createComponent(CategoriesPageComponent);
    expect(mockCategoriesStore.loadCategories).toHaveBeenCalledTimes(1);
  });

  it('should have correct displayed columns', () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    expect(fixture.componentInstance.displayedColumns).toEqual([
      'name',
      'description',
      'productCount',
      'isActive',
      'actions',
    ]);
  });

  it('should call loadCategories with page params on page change', () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    const event: PageEvent = { pageIndex: 2, pageSize: 25, length: 100 };
    fixture.componentInstance.onPageChange(event);
    expect(mockCategoriesStore.loadCategories).toHaveBeenCalledWith({
      page: 2,
      size: 25,
    });
  });

  it('should call loadCategories with ASC sort on sort change', () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    const sort: Sort = { active: 'name', direction: 'asc' };
    fixture.componentInstance.onSortChange(sort);
    expect(mockCategoriesStore.loadCategories).toHaveBeenCalledWith({
      sortBy: 'name',
      sortDirection: 'ASC',
    });
  });

  it('should call loadCategories with DESC sort on sort change', () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    const sort: Sort = { active: 'name', direction: 'desc' };
    fixture.componentInstance.onSortChange(sort);
    expect(mockCategoriesStore.loadCategories).toHaveBeenCalledWith({
      sortBy: 'name',
      sortDirection: 'DESC',
    });
  });

  it('should call loadCategories without sort direction on empty sort', () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    const sort: Sort = { active: '', direction: '' };
    fixture.componentInstance.onSortChange(sort);
    expect(mockCategoriesStore.loadCategories).toHaveBeenCalledWith({
      sortBy: undefined,
      sortDirection: undefined,
    });
  });

  it('should call MatDialog.open for create dialog and reload on close with result', () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);

    const dialogRefMock = { afterClosed: vi.fn(() => of(true)) };
    const openSpy = vi.fn().mockReturnValue(dialogRefMock);
    (fixture.componentInstance as unknown as Record<string, unknown>)['dialog'] = { open: openSpy };

    mockCategoriesStore.loadCategories.mockClear();

    fixture.componentInstance.openCreateDialog();

    expect(openSpy).toHaveBeenCalledWith(
      CategoryDialogComponent,
      expect.objectContaining({ width: '480px', data: null }),
    );
    expect(mockCategoriesStore.loadCategories).toHaveBeenCalled();
  });

  it('should call MatDialog.open for edit dialog and reload on close with result', () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);

    const dialogRefMock = { afterClosed: vi.fn(() => of(true)) };
    const openSpy = vi.fn().mockReturnValue(dialogRefMock);
    (fixture.componentInstance as unknown as Record<string, unknown>)['dialog'] = { open: openSpy };

    mockCategoriesStore.loadCategories.mockClear();

    const category = {
      publicId: 'cat-1',
      name: 'Test',
      description: 'Desc',
      productCount: 0,
      isActive: true,
    };

    fixture.componentInstance.openEditDialog(category);

    expect(openSpy).toHaveBeenCalledWith(
      CategoryDialogComponent,
      expect.objectContaining({ width: '480px', data: category }),
    );
    expect(mockCategoriesStore.loadCategories).toHaveBeenCalled();
  });

  it('should delete category when confirmed', async () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    mockConfirm.confirm.mockResolvedValue(true);
    mockCategoriesStore.deleteCategory.mockResolvedValue(true);
    mockCategoriesStore.loadCategories.mockClear();

    await fixture.componentInstance.deleteCategory('cat-1');

    expect(mockConfirm.confirm).toHaveBeenCalledWith({
      messageKey: 'categories.DELETE_CONFIRM',
    });
    expect(mockCategoriesStore.deleteCategory).toHaveBeenCalledWith('cat-1');
    expect(mockNotifications.success).toHaveBeenCalledWith('common.OPERATION_SUCCESS');
    expect(mockCategoriesStore.loadCategories).toHaveBeenCalled();
  });

  it('should not delete category when not confirmed', async () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    mockConfirm.confirm.mockResolvedValue(false);

    await fixture.componentInstance.deleteCategory('cat-1');

    expect(mockCategoriesStore.deleteCategory).not.toHaveBeenCalled();
  });

  it('should show error notification when delete fails', async () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    mockConfirm.confirm.mockResolvedValue(true);
    mockCategoriesStore.deleteCategory.mockResolvedValue(false);

    await fixture.componentInstance.deleteCategory('cat-1');

    expect(mockNotifications.error).toHaveBeenCalledWith('common.OPERATION_ERROR');
  });

  it('should toggle active and reload on success', async () => {
    const fixture = TestBed.createComponent(CategoriesPageComponent);
    mockCategoriesStore.toggleActive.mockResolvedValue(true);
    mockCategoriesStore.loadCategories.mockClear();

    await fixture.componentInstance.toggleActive('cat-1');

    expect(mockCategoriesStore.toggleActive).toHaveBeenCalledWith('cat-1');
    expect(mockCategoriesStore.loadCategories).toHaveBeenCalled();
  });
});

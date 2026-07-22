import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CategoriesStore } from 'categories';
import { CategoryDialogComponent } from './category-dialog.component';
import type { CategoryResponse } from 'api-contracts';

describe('CategoryDialogComponent', () => {

  describe('create mode (data=null)', () => {
    const mockCategoriesStore = {
      createCategory: vi.fn(),
      updateCategory: vi.fn(),
    };

    const mockDialogRef = {
      close: vi.fn(),
    };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [CategoryDialogComponent],
        providers: [
          provideTranslateService(),
          { provide: CategoriesStore, useValue: mockCategoriesStore },
          { provide: MatDialogRef, useValue: mockDialogRef },
          { provide: MAT_DIALOG_DATA, useValue: null },
        ],
      }).compileComponents();
    });

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should create', () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      expect(fixture.componentInstance).toBeTruthy();
    });

    it('should set isEditing to false when data is null', () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      expect(fixture.componentInstance.isEditing).toBeFalsy();
    });

    it('should have empty name and description signals', () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      expect(fixture.componentInstance.name()).toBe('');
      expect(fixture.componentInstance.description()).toBe('');
    });

    it('should not submit when name is empty', async () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      fixture.componentInstance.name.set('');
      fixture.componentInstance.description.set('Some description');

      await fixture.componentInstance.submit();

      expect(mockCategoriesStore.createCategory).not.toHaveBeenCalled();
      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });

    it('should not submit when description is empty', async () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      fixture.componentInstance.name.set('Some name');
      fixture.componentInstance.description.set('');

      await fixture.componentInstance.submit();

      expect(mockCategoriesStore.createCategory).not.toHaveBeenCalled();
      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });

    it('should call createCategory and close dialog on success', async () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      fixture.componentInstance.name.set('New Category');
      fixture.componentInstance.description.set('New Description');

      mockCategoriesStore.createCategory.mockResolvedValue({
        publicId: 'new-1',
        name: 'New Category',
        description: 'New Description',
      } as CategoryResponse);

      await fixture.componentInstance.submit();

      expect(mockCategoriesStore.createCategory).toHaveBeenCalledWith({
        name: 'New Category',
        description: 'New Description',
      });
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should not close dialog when createCategory returns null', async () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      fixture.componentInstance.name.set('New Category');
      fixture.componentInstance.description.set('New Description');

      mockCategoriesStore.createCategory.mockResolvedValue(null);

      await fixture.componentInstance.submit();

      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });
  });

  describe('edit mode (data provided)', () => {
    const existingCategory: CategoryResponse = {
      publicId: 'existing-1',
      name: 'Existing Category',
      description: 'Existing Description',
      productCount: 5,
      isActive: true,
    };

    const mockCategoriesStore = {
      createCategory: vi.fn(),
      updateCategory: vi.fn(),
    };

    const mockDialogRef = {
      close: vi.fn(),
    };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [CategoryDialogComponent],
        providers: [
          provideTranslateService(),
          { provide: CategoriesStore, useValue: mockCategoriesStore },
          { provide: MatDialogRef, useValue: mockDialogRef },
          { provide: MAT_DIALOG_DATA, useValue: existingCategory },
        ],
      }).compileComponents();
    });

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should create', () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      expect(fixture.componentInstance).toBeTruthy();
    });

    it('should set isEditing to true when data is provided', () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      expect(fixture.componentInstance.isEditing).toBeTruthy();
    });

    it('should pre-fill name and description from data', () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      expect(fixture.componentInstance.name()).toBe('Existing Category');
      expect(fixture.componentInstance.description()).toBe('Existing Description');
    });

    it('should call updateCategory and close dialog on success', async () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      fixture.componentInstance.name.set('Updated Category');
      fixture.componentInstance.description.set('Updated Description');

      mockCategoriesStore.updateCategory.mockResolvedValue({
        publicId: 'existing-1',
        name: 'Updated Category',
        description: 'Updated Description',
      } as CategoryResponse);

      await fixture.componentInstance.submit();

      expect(mockCategoriesStore.updateCategory).toHaveBeenCalledWith('existing-1', {
        name: 'Updated Category',
        description: 'Updated Description',
      });
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should not close dialog when updateCategory returns null', async () => {
      const fixture = TestBed.createComponent(CategoryDialogComponent);
      fixture.componentInstance.name.set('Updated Category');
      fixture.componentInstance.description.set('Updated Description');

      mockCategoriesStore.updateCategory.mockResolvedValue(null);

      await fixture.componentInstance.submit();

      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });
  });
});

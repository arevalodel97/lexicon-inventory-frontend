import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { InventoryPageComponent } from './inventory-page.component';
import { InventoryStore } from 'inventory';
import { AuthStore } from 'auth';
import { NotificationsService } from 'shared';
import type { PageEvent } from '@angular/material/paginator';
import type { Sort } from '@angular/material/sort';

describe('InventoryPageComponent', () => {
  let component: InventoryPageComponent;
  let fixture: ComponentFixture<InventoryPageComponent>;
  let inventoryStore: Partial<InventoryStore>;
  let notificationsService: Partial<NotificationsService>;
  let authStore: Partial<AuthStore>;
  let dialog: Partial<MatDialog>;

  const mockList = () => ({
    data: { status: 'idle', data: null, error: null },
    pagination: {
      page: 0,
      size: 20,
      totalElements: 0,
      totalPages: 0,
      first: true,
      last: true,
    },
    filters: {},
  });

  const mockAction = () => ({
    isProcessing: false,
    error: null,
  });

  beforeEach(async () => {
    inventoryStore = {
      list: mockList as any,
      action: mockAction as any,
      loadMovements: vi.fn().mockResolvedValue(undefined),
      confirmMovement: vi.fn().mockResolvedValue({}),
      cancelMovement: vi.fn().mockResolvedValue({}),
    };

    notificationsService = {
      success: vi.fn(),
      error: vi.fn(),
    };

    authStore = {
      hasPermission: vi.fn().mockReturnValue(true),
    };

    dialog = {
      open: vi.fn().mockReturnValue({
        afterClosed: () => of(true),
      } as Partial<MatDialogRef<unknown>>),
    };

    await TestBed.configureTestingModule({
      imports: [InventoryPageComponent],
      providers: [
        provideTranslateService(),
        provideNoopAnimations(),
        { provide: InventoryStore, useValue: inventoryStore },
        { provide: NotificationsService, useValue: notificationsService },
        { provide: AuthStore, useValue: authStore },
      ],
    }).compileComponents();

    TestBed.overrideProvider(MatDialog, { useValue: dialog });

    fixture = TestBed.createComponent(InventoryPageComponent);
    component = fixture.componentInstance;
  });

  describe('creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should call loadMovements on construction', () => {
      TestBed.createComponent(InventoryPageComponent);
      expect(inventoryStore.loadMovements).toHaveBeenCalled();
    });
  });

  describe('displayedColumns', () => {
    it('should have the expected columns', () => {
      expect(component.displayedColumns).toEqual([
        'productName',
        'movementType',
        'quantity',
        'status',
        'referenceNumber',
        'createdAt',
        'actions',
      ]);
    });
  });

  describe('load', () => {
    it('should call loadMovements with filters', () => {
      component.statusFilter.set('PENDING');
      component.typeFilter.set('INBOUND');
      component.load();

      expect(inventoryStore.loadMovements).toHaveBeenCalledWith({
        status: 'PENDING',
        movementType: 'INBOUND',
      });
    });

    it('should call loadMovements without undefined filters', () => {
      component.load();

      expect(inventoryStore.loadMovements).not.toHaveBeenCalledWith(
        expect.objectContaining({ status: expect.anything() }),
      );
    });
  });

  describe('onPageChange', () => {
    it('should call loadMovements with page and size', () => {
      const event: PageEvent = { pageIndex: 2, pageSize: 10, length: 100 } as PageEvent;
      component.onPageChange(event);

      expect(inventoryStore.loadMovements).toHaveBeenCalledWith({ page: 2, size: 10 });
    });
  });

  describe('onSortChange', () => {
    it('should call loadMovements with sort params asc', () => {
      const sort: Sort = { active: 'createdAt', direction: 'asc' };
      component.onSortChange(sort);

      expect(inventoryStore.loadMovements).toHaveBeenCalledWith({
        sortBy: 'createdAt',
        sortDirection: 'ASC',
      });
    });

    it('should call loadMovements with sort params desc', () => {
      const sort: Sort = { active: 'createdAt', direction: 'desc' };
      component.onSortChange(sort);

      expect(inventoryStore.loadMovements).toHaveBeenCalledWith({
        sortBy: 'createdAt',
        sortDirection: 'DESC',
      });
    });

    it('should not send sortDirection when direction is empty', () => {
      const sort: Sort = { active: '', direction: '' };
      component.onSortChange(sort);

      expect(inventoryStore.loadMovements).toHaveBeenCalledWith({
        sortBy: undefined,
        sortDirection: undefined,
      });
    });
  });

  describe('openCreateDialog', () => {
    it('should open the movement dialog', () => {
      component.openCreateDialog();
      expect(dialog.open).toHaveBeenCalled();
    });
  });

  describe('confirmMovement', () => {
    it('should confirm and notify success', async () => {
      (inventoryStore.confirmMovement as ReturnType<typeof vi.fn>).mockResolvedValue({});
      component.load = vi.fn();

      await component.confirmMovement('mov-1');

      expect(inventoryStore.confirmMovement).toHaveBeenCalledWith('mov-1');
      expect(notificationsService.success).toHaveBeenCalledWith('common.OPERATION_SUCCESS');
      expect(component.load).toHaveBeenCalled();
    });

    it('should notify error on confirm failure', async () => {
      (inventoryStore.confirmMovement as ReturnType<typeof vi.fn>).mockResolvedValue(null);
      component.load = vi.fn();

      await component.confirmMovement('mov-1');

      expect(notificationsService.error).toHaveBeenCalledWith('common.OPERATION_ERROR');
      expect(component.load).not.toHaveBeenCalled();
    });
  });

  describe('cancelMovement', () => {
    it('should cancel and notify success', async () => {
      (inventoryStore.cancelMovement as ReturnType<typeof vi.fn>).mockResolvedValue({});
      component.load = vi.fn();

      await component.cancelMovement('mov-1');

      expect(inventoryStore.cancelMovement).toHaveBeenCalledWith('mov-1');
      expect(notificationsService.success).toHaveBeenCalledWith('common.OPERATION_SUCCESS');
      expect(component.load).toHaveBeenCalled();
    });

    it('should notify error on cancel failure', async () => {
      (inventoryStore.cancelMovement as ReturnType<typeof vi.fn>).mockResolvedValue(null);
      component.load = vi.fn();

      await component.cancelMovement('mov-1');

      expect(notificationsService.error).toHaveBeenCalledWith('common.OPERATION_ERROR');
      expect(component.load).not.toHaveBeenCalled();
    });
  });

  describe('getStatusClass', () => {
    it('should return status-confirmed for CONFIRMED', () => {
      expect(component.getStatusClass('CONFIRMED')).toBe('status-confirmed');
    });

    it('should return status-pending for PENDING', () => {
      expect(component.getStatusClass('PENDING')).toBe('status-pending');
    });

    it('should return status-cancelled for CANCELLED', () => {
      expect(component.getStatusClass('CANCELLED')).toBe('status-cancelled');
    });

    it('should return empty string for unknown status', () => {
      expect(component.getStatusClass('UNKNOWN')).toBe('');
    });
  });

  describe('exposed signals', () => {
    it('should expose list from store', () => {
      expect(component.list).toBeDefined();
    });

    it('should expose action from store', () => {
      expect(component.action).toBeDefined();
    });
  });
});

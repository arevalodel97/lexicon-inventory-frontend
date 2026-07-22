import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { InventoryDetailPageComponent } from './inventory-detail-page.component';
import { InventoryStore } from 'inventory';
import { AuthStore } from 'auth';
import { NotificationsService } from 'shared';

describe('InventoryDetailPageComponent', () => {
  let component: InventoryDetailPageComponent;
  let fixture: ComponentFixture<InventoryDetailPageComponent>;
  let inventoryStore: Partial<InventoryStore>;
  let notificationsService: Partial<NotificationsService>;
  let authStore: Partial<AuthStore>;
  let activatedRoute: Partial<ActivatedRoute>;

  const mockMovement = {
    publicId: 'mov-1',
    productPublicId: 'prod-1',
    productName: 'Test Product',
    movementType: 'INBOUND',
    quantity: 10,
    unitPrice: 50,
    referenceNumber: 'REF-001',
    notes: 'Test movement',
    status: 'PENDING',
    performedByPublicId: 'user-1',
    performedByName: 'Test User',
    createdAt: '2025-01-01T00:00:00Z',
  };

  beforeEach(async () => {
    inventoryStore = {
      loadMovement: vi.fn().mockResolvedValue(undefined),
      confirmMovement: vi.fn().mockResolvedValue(mockMovement),
      cancelMovement: vi.fn().mockResolvedValue(mockMovement),
      detail: vi.fn().mockReturnValue({
        data: { data: mockMovement, status: 'success', error: null },
      }) as any,
    };

    notificationsService = {
      success: vi.fn(),
      error: vi.fn(),
    };

    authStore = {
      hasPermission: vi.fn().mockReturnValue(true),
    };

    activatedRoute = {
      snapshot: {
        paramMap: convertToParamMap({ id: 'mov-1' }),
      },
    } as any;

    await TestBed.configureTestingModule({
      imports: [InventoryDetailPageComponent],
      providers: [
        provideTranslateService(),
        provideNoopAnimations(),
        { provide: InventoryStore, useValue: inventoryStore },
        { provide: NotificationsService, useValue: notificationsService },
        { provide: AuthStore, useValue: authStore },
        { provide: ActivatedRoute, useValue: activatedRoute },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(InventoryDetailPageComponent);
    component = fixture.componentInstance;
  });

  describe('creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should loadMovement with id from route param', () => {
      component.ngOnInit();

      expect(inventoryStore.loadMovement).toHaveBeenCalledWith('mov-1');
    });

    it('should not call loadMovement when id is missing', () => {
      activatedRoute.snapshot = {
        paramMap: convertToParamMap({}),
      } as any;

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [InventoryDetailPageComponent],
        providers: [
          provideTranslateService(),
          provideNoopAnimations(),
          { provide: InventoryStore, useValue: { loadMovement: vi.fn() } },
          { provide: NotificationsService, useValue: { success: vi.fn(), error: vi.fn() } },
          { provide: AuthStore, useValue: { hasPermission: vi.fn().mockReturnValue(true) } },
          { provide: ActivatedRoute, useValue: activatedRoute },
        ],
      }).compileComponents();

      const comp = TestBed.createComponent(InventoryDetailPageComponent).componentInstance;
      comp.ngOnInit();

      expect(inventoryStore.loadMovement).not.toHaveBeenCalled();
    });
  });

  describe('confirm', () => {
    it('should confirm movement and notify success', async () => {
      await component.confirm();

      expect(inventoryStore.confirmMovement).toHaveBeenCalledWith('mov-1');
      expect(notificationsService.success).toHaveBeenCalledWith('common.OPERATION_SUCCESS');
    });

    it('should notify error on confirm failure', async () => {
      (inventoryStore.confirmMovement as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      await component.confirm();

      expect(notificationsService.error).toHaveBeenCalledWith('common.OPERATION_ERROR');
      expect(notificationsService.success).not.toHaveBeenCalled();
    });
  });

  describe('cancelMovement', () => {
    it('should cancel movement and notify success', async () => {
      await component.cancelMovement();

      expect(inventoryStore.cancelMovement).toHaveBeenCalledWith('mov-1');
      expect(notificationsService.success).toHaveBeenCalledWith('common.OPERATION_SUCCESS');
    });

    it('should notify error on cancel failure', async () => {
      (inventoryStore.cancelMovement as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      await component.cancelMovement();

      expect(notificationsService.error).toHaveBeenCalledWith('common.OPERATION_ERROR');
      expect(notificationsService.success).not.toHaveBeenCalled();
    });
  });

  describe('detail signal', () => {
    it('should expose detail from store', () => {
      expect(component.detail).toBeDefined();
    });
  });
});

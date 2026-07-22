import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { RolesPageComponent } from './roles-page.component';
import { RolesStore } from 'roles';
import { AuthStore } from 'auth';
import { ConfirmationService, NotificationsService } from 'shared';
import type { RoleResponse } from 'api-contracts';
import type { RolesListState } from 'roles';

const mockRole: RoleResponse = {
  publicId: 'role-1',
  name: 'Admin',
  description: 'Administrator role',
  permissions: [{ publicId: 'perm-1', name: 'USER_READ' }],
};

function buildListState(roles: RoleResponse[] = [mockRole]): RolesListState {
  return {
    data: { status: 'success', data: roles, error: null },
    pagination: { page: 0, size: 20, totalElements: roles.length, totalPages: 1, first: true, last: true },
    filters: {},
  };
}

describe('RolesPageComponent', () => {
  let component: RolesPageComponent;
  let mockRolesStore: Partial<RolesStore>;
  let mockDialog: { open: ReturnType<typeof vi.fn> };
  let mockConfirm: { confirm: ReturnType<typeof vi.fn> };
  let mockNotifications: { success: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn> };
  let mockAuthStore: Partial<AuthStore>;
  let listSignal: ReturnType<typeof signal<RolesListState>>;

  beforeEach(async () => {
    listSignal = signal(buildListState());

    mockRolesStore = {
      loadRoles: vi.fn().mockResolvedValue(undefined),
      deleteRole: vi.fn().mockResolvedValue(true),
      list: listSignal.asReadonly(),
    };

    mockDialog = { open: vi.fn() };
    mockConfirm = { confirm: vi.fn() };
    mockNotifications = { success: vi.fn(), error: vi.fn() };
    mockAuthStore = { hasPermission: vi.fn().mockReturnValue(true) };

    TestBed.configureTestingModule({
      imports: [RolesPageComponent],
      providers: [
        provideTranslateService(),
        provideNoopAnimations(),
        { provide: RolesStore, useValue: mockRolesStore },
        { provide: MatDialog, useValue: mockDialog },
        { provide: ConfirmationService, useValue: mockConfirm },
        { provide: NotificationsService, useValue: mockNotifications },
        { provide: AuthStore, useValue: mockAuthStore },
      ],
    });
    TestBed.overrideProvider(MatDialog, { useValue: mockDialog });
    await TestBed.compileComponents();

    const fixture = TestBed.createComponent(RolesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call loadRoles on construction', () => {
    expect(mockRolesStore.loadRoles).toHaveBeenCalledTimes(1);
  });

  it('should have correct displayed columns', () => {
    expect(component.cols).toEqual(['name', 'description', 'permissions', 'actions']);
  });

  it('should delete role when confirmed', async () => {
    mockConfirm.confirm.mockResolvedValue(true);
    await component.deleteRole('role-1');
    expect(mockConfirm.confirm).toHaveBeenCalled();
    expect(mockRolesStore.deleteRole).toHaveBeenCalledWith('role-1');
    expect(mockNotifications.success).toHaveBeenCalledWith('common.OPERATION_SUCCESS');
  });

  it('should not delete role when confirmation cancelled', async () => {
    mockConfirm.confirm.mockResolvedValue(false);
    await component.deleteRole('role-1');
    expect(mockRolesStore.deleteRole).not.toHaveBeenCalled();
  });

  it('should show error notification when delete fails', async () => {
    mockConfirm.confirm.mockResolvedValue(true);
    (mockRolesStore.deleteRole as ReturnType<typeof vi.fn>).mockResolvedValue(false);
    await component.deleteRole('role-1');
    expect(mockNotifications.error).toHaveBeenCalledWith('common.OPERATION_ERROR');
  });

  it('should open create dialog and reload on positive result', () => {
    const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(true)) };
    mockDialog.open.mockReturnValue(dialogRef);
    component.openCreate();
    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockDialog.open.mock.calls[0][1]).toEqual({ width: '520px', data: null });
    expect(mockRolesStore.loadRoles).toHaveBeenCalledTimes(2);
  });

  it('should open create dialog and not reload on negative result', () => {
    const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(false)) };
    mockDialog.open.mockReturnValue(dialogRef);
    component.openCreate();
    expect(mockRolesStore.loadRoles).toHaveBeenCalledTimes(1);
  });

  it('should open edit dialog with role data and reload on positive result', () => {
    const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(true)) };
    mockDialog.open.mockReturnValue(dialogRef);
    component.openEdit(mockRole);
    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockDialog.open.mock.calls[0][1]).toEqual({ width: '520px', data: mockRole });
    expect(mockRolesStore.loadRoles).toHaveBeenCalledTimes(2);
  });

  it('should reload on page change', () => {
    component.onPageChange({ pageIndex: 2, pageSize: 50, length: 0 });
    expect(mockRolesStore.loadRoles).toHaveBeenCalledWith({ page: 2, size: 50 });
  });

  it('should reload on sort change with ASC', () => {
    component.onSortChange({ active: 'name', direction: 'asc' });
    expect(mockRolesStore.loadRoles).toHaveBeenCalledWith({ sortBy: 'name', sortDirection: 'ASC' });
  });

  it('should reload on sort change with DESC', () => {
    component.onSortChange({ active: 'description', direction: 'desc' });
    expect(mockRolesStore.loadRoles).toHaveBeenCalledWith({ sortBy: 'description', sortDirection: 'DESC' });
  });

  it('should reload when load() is called', () => {
    component.load();
    expect(mockRolesStore.loadRoles).toHaveBeenCalledTimes(2);
  });
});

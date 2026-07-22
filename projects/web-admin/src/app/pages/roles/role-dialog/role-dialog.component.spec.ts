import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { RoleDialogComponent } from './role-dialog.component';
import { RolesStore } from 'roles';
import { PermissionsStore } from 'permissions';
import type { RoleResponse, PermissionResponse } from 'api-contracts';

const mockPermission: PermissionResponse = {
  publicId: 'perm-1',
  name: 'USER_READ',
  description: 'Read users',
};

const mockPermission2: PermissionResponse = {
  publicId: 'perm-2',
  name: 'USER_CREATE',
  description: 'Create users',
};

const mockRole: RoleResponse = {
  publicId: 'role-1',
  name: 'Admin',
  description: 'Administrator role',
  permissions: [{ publicId: 'perm-1', name: 'USER_READ' }],
};

const mockRoleNoPerms: RoleResponse = {
  publicId: 'role-2',
  name: 'Guest',
  description: '',
  permissions: [],
};

function setupModule(data: RoleResponse | null) {
  const mockRolesStore = {
    createRole: vi.fn().mockResolvedValue(mockRole),
    updateRole: vi.fn().mockResolvedValue(mockRole),
  };

  const permListSignal = signal({
    data: { status: 'success' as const, data: [mockPermission, mockPermission2], error: null },
    pagination: { page: 0, size: 20, totalElements: 2, totalPages: 1, first: true, last: true },
    filters: {},
  });

  const mockPermStore = {
    loadAllPermissions: vi.fn().mockResolvedValue(undefined),
    list: permListSignal.asReadonly(),
  };

  const mockDialogRef = { close: vi.fn() };

  return {
    mockRolesStore,
    mockPermStore,
    mockDialogRef,
    async init() {
      await TestBed.configureTestingModule({
        imports: [RoleDialogComponent],
        providers: [
          provideTranslateService(),
          { provide: RolesStore, useValue: mockRolesStore },
          { provide: PermissionsStore, useValue: mockPermStore },
          { provide: MatDialogRef, useValue: mockDialogRef },
          { provide: MAT_DIALOG_DATA, useValue: data },
        ],
      }).compileComponents();
      const fixture = TestBed.createComponent(RoleDialogComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      return { fixture, component, mockRolesStore, mockPermStore, mockDialogRef };
    },
  };
}

describe('RoleDialogComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('in create mode', () => {
    let component: RoleDialogComponent;
    let mockRolesStore: { createRole: ReturnType<typeof vi.fn>; updateRole: ReturnType<typeof vi.fn> };
    let mockDialogRef: { close: ReturnType<typeof vi.fn> };

    beforeEach(async () => {
      const setup = setupModule(null);
      const result = await setup.init();
      component = result.component;
      mockRolesStore = result.mockRolesStore;
      mockDialogRef = result.mockDialogRef;
    });

    it('should have isEditing as false', () => {
      expect(component.isEditing).toBeFalsy();
    });

    it('should have empty form fields', () => {
      expect(component.name()).toBe('');
      expect(component.description()).toBe('');
      expect(component.permissionIds()).toEqual([]);
    });

    it('should load permissions on init', () => {
      expect(component.permissions()).toEqual([mockPermission, mockPermission2]);
    });

    it('should call store.createRole on submit with correct data', async () => {
      component.name.set('Editor');
      component.description.set('Editor role');
      component.permissionIds.set(['perm-1', 'perm-2']);
      await component.submit();
      expect(mockRolesStore.createRole).toHaveBeenCalledWith({
        name: 'Editor',
        description: 'Editor role',
        permissionPublicIds: ['perm-1', 'perm-2'],
      });
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should submit with undefined description when empty', async () => {
      component.name.set('Viewer');
      component.description.set('');
      component.permissionIds.set(['perm-1']);
      await component.submit();
      expect(mockRolesStore.createRole).toHaveBeenCalledWith({
        name: 'Viewer',
        description: undefined,
        permissionPublicIds: ['perm-1'],
      });
    });

    it('should not close dialog when create returns null', async () => {
      mockRolesStore.createRole.mockResolvedValue(null);
      component.name.set('Editor');
      component.description.set('');
      component.permissionIds.set(['perm-1']);
      await component.submit();
      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });

    it('should set isSubmitting to false after submit', async () => {
      component.name.set('Editor');
      component.description.set('');
      component.permissionIds.set(['perm-1']);
      await component.submit();
      expect(component.isSubmitting()).toBeFalsy();
    });
  });

  describe('in edit mode', () => {
    let component: RoleDialogComponent;
    let mockRolesStore: { createRole: ReturnType<typeof vi.fn>; updateRole: ReturnType<typeof vi.fn> };
    let mockDialogRef: { close: ReturnType<typeof vi.fn> };

    beforeEach(async () => {
      const setup = setupModule(mockRole);
      const result = await setup.init();
      component = result.component;
      mockRolesStore = result.mockRolesStore;
      mockDialogRef = result.mockDialogRef;
    });

    it('should have isEditing as true', () => {
      expect(component.isEditing).toBeTruthy();
    });

    it('should pre-fill form fields from role data', () => {
      expect(component.name()).toBe('Admin');
      expect(component.description()).toBe('Administrator role');
      expect(component.permissionIds()).toEqual(['perm-1']);
    });

    it('should load permissions on init', () => {
      expect(component.permissions()).toEqual([mockPermission, mockPermission2]);
    });

    it('should call store.updateRole on submit', async () => {
      component.description.set('Updated description');
      component.permissionIds.set(['perm-1', 'perm-2']);
      await component.submit();
      expect(mockRolesStore.updateRole).toHaveBeenCalledWith('role-1', {
        description: 'Updated description',
        permissionPublicIds: ['perm-1', 'perm-2'],
      });
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should submit with undefined description when empty in edit mode', async () => {
      component.description.set('');
      component.permissionIds.set(['perm-2']);
      await component.submit();
      expect(mockRolesStore.updateRole).toHaveBeenCalledWith('role-1', {
        description: undefined,
        permissionPublicIds: ['perm-2'],
      });
    });

    it('should not close dialog when update returns null', async () => {
      mockRolesStore.updateRole.mockResolvedValue(null);
      component.description.set('desc');
      component.permissionIds.set(['perm-1']);
      await component.submit();
      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });

    it('should not crash when submitting with empty permissionIds', async () => {
      component.permissionIds.set([]);
      mockRolesStore.updateRole.mockClear();
      mockDialogRef.close.mockClear();
      await component.submit();
      expect(mockRolesStore.updateRole).toHaveBeenCalledWith('role-1', {
        description: 'Administrator role',
        permissionPublicIds: [],
      });
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });
  });

  describe('in edit mode with no permissions', () => {
    let component: RoleDialogComponent;

    beforeEach(async () => {
      const setup = setupModule(mockRoleNoPerms);
      const result = await setup.init();
      component = result.component;
    });

    it('should have empty permissionIds when role has no permissions', () => {
      expect(component.permissionIds()).toEqual([]);
    });

    it('should have correct name and description from role', () => {
      expect(component.name()).toBe('Guest');
      expect(component.description()).toBe('');
    });
  });
});

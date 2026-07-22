import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UserDialogComponent } from './user-dialog.component';
import { UsersStore } from 'users';
import { RolesStore } from 'roles';
import type { UserResponse, RoleResponse } from 'api-contracts';

const mockRole: RoleResponse = {
  publicId: 'role-1',
  name: 'Admin',
  description: 'Administrator',
  permissions: [],
};

const mockUser: UserResponse = {
  publicId: 'user-1',
  username: 'jdoe',
  email: 'jdoe@example.com',
  firstName: 'John',
  lastName: 'Doe',
  isActive: true,
  isLocked: false,
  roles: [{ publicId: 'role-1', name: 'Admin' }],
  createdAt: '2024-01-01T00:00:00Z',
};


function setupModule(data: UserResponse | null) {
  const mockUsersStore = {
    createUser: vi.fn().mockResolvedValue(mockUser),
    updateUser: vi.fn().mockResolvedValue(mockUser),
    assignRoles: vi.fn().mockResolvedValue(mockUser),
  };

  const rolesListSignal = signal({
    data: { status: 'success' as const, data: [mockRole], error: null },
    pagination: { page: 0, size: 20, totalElements: 1, totalPages: 1, first: true, last: true },
    filters: {},
  });

  const mockRolesStore = {
    loadAllRoles: vi.fn().mockResolvedValue(undefined),
    list: rolesListSignal.asReadonly(),
  };

  const mockDialogRef = { close: vi.fn() };

  return {
    mockUsersStore,
    mockRolesStore,
    mockDialogRef,
    async init() {
      await TestBed.configureTestingModule({
        imports: [UserDialogComponent],
        providers: [
          provideTranslateService(),
          { provide: UsersStore, useValue: mockUsersStore },
          { provide: RolesStore, useValue: mockRolesStore },
          { provide: MatDialogRef, useValue: mockDialogRef },
          { provide: MAT_DIALOG_DATA, useValue: data },
        ],
      }).compileComponents();
      const fixture = TestBed.createComponent(UserDialogComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      return { fixture, component, mockUsersStore, mockRolesStore, mockDialogRef };
    },
  };
}

describe('UserDialogComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('in create mode', () => {
    let component: UserDialogComponent;
    let mockUsersStore: { createUser: ReturnType<typeof vi.fn>; updateUser: ReturnType<typeof vi.fn>; assignRoles: ReturnType<typeof vi.fn> };
    let mockDialogRef: { close: ReturnType<typeof vi.fn> };

    beforeEach(async () => {
      const setup = setupModule(null);
      const result = await setup.init();
      component = result.component;
      mockUsersStore = result.mockUsersStore;
      mockDialogRef = result.mockDialogRef;
    });

    it('should have isEditing as false', () => {
      expect(component.isEditing).toBeFalsy();
    });

    it('should have empty form fields', () => {
      expect(component.username()).toBe('');
      expect(component.email()).toBe('');
      expect(component.password()).toBe('');
      expect(component.firstName()).toBe('');
      expect(component.lastName()).toBe('');
      expect(component.rolePublicIds()).toEqual([]);
    });

    it('should not be valid when form is empty', () => {
      expect(component.isFormValid()).toBeFalsy();
    });

    it('should be valid when all fields are filled', () => {
      component.username.set('jdoe');
      component.email.set('jdoe@example.com');
      component.password.set('secret');
      component.firstName.set('John');
      component.lastName.set('Doe');
      component.rolePublicIds.set(['role-1']);
      expect(component.isFormValid()).toBeTruthy();
    });

    it('should not be valid when rolePublicIds is empty', () => {
      component.username.set('jdoe');
      component.email.set('jdoe@example.com');
      component.password.set('secret');
      component.firstName.set('John');
      component.lastName.set('Doe');
      component.rolePublicIds.set([]);
      expect(component.isFormValid()).toBeFalsy();
    });

    it('should call store.createUser on submit with correct data', async () => {
      component.username.set('jdoe');
      component.email.set('jdoe@example.com');
      component.password.set('secret');
      component.firstName.set('John');
      component.lastName.set('Doe');
      component.rolePublicIds.set(['role-1']);
      await component.submit();
      expect(mockUsersStore.createUser).toHaveBeenCalledWith({
        username: 'jdoe',
        email: 'jdoe@example.com',
        password: 'secret',
        firstName: 'John',
        lastName: 'Doe',
        rolePublicIds: ['role-1'],
      });
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should set isSubmitting while submitting', () => {
      expect(component.isSubmitting()).toBeFalsy();
    });
  });

  describe('in edit mode', () => {
    let component: UserDialogComponent;
    let mockUsersStore: { createUser: ReturnType<typeof vi.fn>; updateUser: ReturnType<typeof vi.fn>; assignRoles: ReturnType<typeof vi.fn> };
    let mockDialogRef: { close: ReturnType<typeof vi.fn> };

    beforeEach(async () => {
      const setup = setupModule(mockUser);
      const result = await setup.init();
      component = result.component;
      mockUsersStore = result.mockUsersStore;
      mockDialogRef = result.mockDialogRef;
    });

    it('should have isEditing as true', () => {
      expect(component.isEditing).toBeTruthy();
    });

    it('should pre-fill form fields from user data', () => {
      expect(component.username()).toBe('jdoe');
      expect(component.email()).toBe('jdoe@example.com');
      expect(component.firstName()).toBe('John');
      expect(component.lastName()).toBe('Doe');
      expect(component.rolePublicIds()).toEqual(['role-1']);
    });

    it('should have empty password field', () => {
      expect(component.password()).toBe('');
    });

    it('should not be valid when form is empty (edit mode)', () => {
      component.firstName.set('');
      component.lastName.set('');
      component.email.set('');
      component.rolePublicIds.set([]);
      expect(component.isFormValid()).toBeFalsy();
    });

    it('should not require username and password in edit mode', () => {
      component.username.set('');
      component.password.set('');
      component.email.set('jdoe@example.com');
      component.firstName.set('John');
      component.lastName.set('Doe');
      component.rolePublicIds.set(['role-1']);
      expect(component.isFormValid()).toBeTruthy();
    });

    it('should call store.updateUser on submit', async () => {
      component.firstName.set('Jane');
      component.lastName.set('Doe');
      component.email.set('jane@example.com');
      await component.submit();
      expect(mockUsersStore.updateUser).toHaveBeenCalledWith('user-1', {
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@example.com',
      });
      expect(mockUsersStore.assignRoles).toHaveBeenCalledWith('user-1', ['role-1']);
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should not call assignRoles when rolePublicIds is empty', async () => {
      mockUsersStore.assignRoles.mockClear();
      component.rolePublicIds.set([]);
      await component.submit();
      expect(mockUsersStore.updateUser).toHaveBeenCalled();
      expect(mockUsersStore.assignRoles).not.toHaveBeenCalled();
    });

    it('should call assignRoles with updated rolePublicIds', async () => {
      component.rolePublicIds.set(['role-1', 'role-2']);
      await component.submit();
      expect(mockUsersStore.assignRoles).toHaveBeenCalledWith('user-1', ['role-1', 'role-2']);
    });
  });
});

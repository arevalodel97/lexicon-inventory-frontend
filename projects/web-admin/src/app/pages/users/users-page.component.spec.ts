import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { UsersPageComponent } from './users-page.component';
import { UsersStore } from 'users';
import { AuthStore } from 'auth';
import { ConfirmationService, NotificationsService } from 'shared';
import type { UserResponse } from 'api-contracts';
import type { UsersListState } from 'users';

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

function buildListState(users: UserResponse[] = [mockUser]): UsersListState {
  return {
    data: { status: 'success', data: users, error: null },
    pagination: { page: 0, size: 20, totalElements: users.length, totalPages: 1, first: true, last: true },
    filters: {},
  };
}

describe('UsersPageComponent', () => {
  let component: UsersPageComponent;
  let mockUsersStore: Partial<UsersStore>;
  let mockDialog: { open: ReturnType<typeof vi.fn> };
  let mockConfirm: { confirm: ReturnType<typeof vi.fn> };
  let mockNotifications: { success: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn> };
  let mockAuthStore: Partial<AuthStore>;
  let listSignal: ReturnType<typeof signal<UsersListState>>;

  beforeEach(async () => {
    listSignal = signal(buildListState());

    mockUsersStore = {
      loadUsers: vi.fn().mockResolvedValue(undefined),
      deleteUser: vi.fn().mockResolvedValue(true),
      toggleActive: vi.fn().mockResolvedValue(mockUser),
      list: listSignal.asReadonly(),
    };

    mockDialog = { open: vi.fn() };
    mockConfirm = { confirm: vi.fn() };
    mockNotifications = { success: vi.fn(), error: vi.fn() };
    mockAuthStore = { hasPermission: vi.fn().mockReturnValue(true) };

    TestBed.configureTestingModule({
      imports: [UsersPageComponent],
      providers: [
        provideTranslateService(),
        provideNoopAnimations(),
        { provide: UsersStore, useValue: mockUsersStore },
        { provide: MatDialog, useValue: mockDialog },
        { provide: ConfirmationService, useValue: mockConfirm },
        { provide: NotificationsService, useValue: mockNotifications },
        { provide: AuthStore, useValue: mockAuthStore },
      ],
    });
    TestBed.overrideProvider(MatDialog, { useValue: mockDialog });
    await TestBed.compileComponents();

    const fixture = TestBed.createComponent(UsersPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call loadUsers on construction', () => {
    expect(mockUsersStore.loadUsers).toHaveBeenCalledTimes(1);
  });

  it('should have correct displayed columns', () => {
    expect(component.displayedColumns).toEqual(['username', 'email', 'firstName', 'lastName', 'isActive', 'actions']);
  });

  it('should delete user when confirmed', async () => {
    mockConfirm.confirm.mockResolvedValue(true);
    await component.deleteUser('user-1');
    expect(mockConfirm.confirm).toHaveBeenCalled();
    expect(mockUsersStore.deleteUser).toHaveBeenCalledWith('user-1');
    expect(mockNotifications.success).toHaveBeenCalledWith('common.OPERATION_SUCCESS');
    expect(mockUsersStore.loadUsers).toHaveBeenCalledTimes(2);
  });

  it('should not delete user when confirmation cancelled', async () => {
    mockConfirm.confirm.mockResolvedValue(false);
    await component.deleteUser('user-1');
    expect(mockUsersStore.deleteUser).not.toHaveBeenCalled();
  });

  it('should toggle active and reload on success', async () => {
    (mockUsersStore.toggleActive as ReturnType<typeof vi.fn>).mockResolvedValue(mockUser);
    await component.toggleActive('user-1');
    expect(mockUsersStore.toggleActive).toHaveBeenCalledWith('user-1');
    expect(mockUsersStore.loadUsers).toHaveBeenCalledTimes(2);
  });

  it('should reload with username filter when load() is called', () => {
    component.usernameFilter.set('jdoe');
    component.load();
    expect(mockUsersStore.loadUsers).toHaveBeenCalledWith({ username: 'jdoe' });
  });

  it('should reload with undefined username when filter is empty', () => {
    component.usernameFilter.set('');
    component.load();
    expect(mockUsersStore.loadUsers).toHaveBeenCalledWith({ username: undefined });
  });

  it('should open create dialog and reload on positive result', () => {
    const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(true)) };
    mockDialog.open.mockReturnValue(dialogRef);
    component.openCreateDialog();
    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockDialog.open.mock.calls[0][1]).toEqual({ width: '520px', data: null });
    expect(mockUsersStore.loadUsers).toHaveBeenCalledTimes(2);
  });

  it('should open create dialog and not reload on negative result', () => {
    const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(false)) };
    mockDialog.open.mockReturnValue(dialogRef);
    component.openCreateDialog();
    expect(mockUsersStore.loadUsers).toHaveBeenCalledTimes(1);
  });

  it('should open edit dialog with user data and reload on positive result', () => {
    const dialogRef = { afterClosed: vi.fn().mockReturnValue(of(true)) };
    mockDialog.open.mockReturnValue(dialogRef);
    component.openEditDialog(mockUser);
    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockDialog.open.mock.calls[0][1]).toEqual({ width: '520px', data: mockUser });
    expect(mockUsersStore.loadUsers).toHaveBeenCalledTimes(2);
  });

  it('should reload on page change', () => {
    component.onPageChange({ pageIndex: 1, pageSize: 10, length: 0 });
    expect(mockUsersStore.loadUsers).toHaveBeenCalledWith({ page: 1, size: 10 });
  });

  it('should reload on sort change with ASC direction', () => {
    component.onSortChange({ active: 'username', direction: 'asc' });
    expect(mockUsersStore.loadUsers).toHaveBeenCalledWith({ sortBy: 'username', sortDirection: 'ASC' });
  });

  it('should reload on sort change with DESC direction', () => {
    component.onSortChange({ active: 'email', direction: 'desc' });
    expect(mockUsersStore.loadUsers).toHaveBeenCalledWith({ sortBy: 'email', sortDirection: 'DESC' });
  });

  it('should reload on sort change with no direction', () => {
    component.onSortChange({ active: '', direction: '' });
    expect(mockUsersStore.loadUsers).toHaveBeenCalledWith({ sortBy: undefined, sortDirection: undefined });
  });

  it('should show error notification when delete fails', async () => {
    mockConfirm.confirm.mockResolvedValue(true);
    (mockUsersStore.deleteUser as ReturnType<typeof vi.fn>).mockResolvedValue(false);
    await component.deleteUser('user-1');
    expect(mockNotifications.error).toHaveBeenCalledWith('common.OPERATION_ERROR');
  });
});

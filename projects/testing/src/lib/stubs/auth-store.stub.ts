import { Injectable, computed } from '@angular/core';
import { signal } from '@angular/core';
import type { AuthState } from 'auth';
import { createInitialAuthState } from 'auth';
import type { PermissionName } from 'api-contracts';

@Injectable()
export class AuthStoreStub {
  private readonly stateSignal = signal<AuthState>({
    ...createInitialAuthState(),
    accessToken: 'test-access-token',
    refreshToken: 'test-refresh-token',
    tokenType: 'Bearer',
    expiresIn: 900000,
    userPublicId: 'test-user-id',
    username: 'testuser',
    roles: ['ADMIN'],
    permissions: [
      'PRODUCT_READ', 'PRODUCT_CREATE', 'PRODUCT_UPDATE', 'PRODUCT_DELETE',
      'INVENTORY_READ', 'INVENTORY_CREATE', 'INVENTORY_CONFIRM', 'INVENTORY_CANCEL',
      'USER_READ', 'USER_CREATE', 'USER_UPDATE', 'USER_DELETE',
      'ROLE_READ', 'ROLE_CREATE', 'ROLE_UPDATE', 'ROLE_DELETE',
      'CATEGORY_READ', 'CATEGORY_CREATE', 'CATEGORY_UPDATE', 'CATEGORY_DELETE',
      'DASHBOARD_READ', 'DASHBOARD_VIEW',
    ],
    expiresAt: new Date(Date.now() + 900000).toISOString(),
  });

  readonly state = this.stateSignal.asReadonly();
  readonly isAuthenticated = computed(() => true);
  readonly accessToken = computed(() => 'test-access-token');
  readonly refreshToken = computed(() => 'test-refresh-token');
  readonly roles = computed(() => ['ADMIN']);
  readonly permissions = computed(() => this.stateSignal().permissions);

  get currentState(): AuthState {
    return this.stateSignal();
  }

  setState(state: AuthState): void {
    this.stateSignal.set(state);
  }

  clearAuth(): void {
    this.stateSignal.set(createInitialAuthState());
  }

  hasPermission(permission: PermissionName | PermissionName[]): boolean {
    if (Array.isArray(permission)) {
      return permission.some((p) => this.stateSignal().permissions.includes(p));
    }
    return this.stateSignal().permissions.includes(permission);
  }

  hasDashboardAccess(): boolean {
    return true;
  }

  hasAnyPermission(...permissions: PermissionName[]): boolean {
    return permissions.some((p) => this.stateSignal().permissions.includes(p));
  }

  hasAllPermissions(...permissions: PermissionName[]): boolean {
    return permissions.every((p) => this.stateSignal().permissions.includes(p));
  }
}

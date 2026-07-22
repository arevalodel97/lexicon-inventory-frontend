import { Injectable, computed, inject } from '@angular/core';
import { signal } from '@angular/core';
import type { AuthState } from '../domain/auth-state';
import { createInitialAuthState } from '../domain/auth-state';
import { AuthStorageService } from '../infrastructure/auth-storage.service';
import type { PermissionName } from 'api-contracts';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly storage = inject(AuthStorageService);

  private readonly stateSignal = signal<AuthState>(this.storage.loadState());

  readonly state = this.stateSignal.asReadonly();

  readonly isAuthenticated = computed(() => {
    const s = this.stateSignal();
    return !!s.accessToken && s.accessToken.length > 0;
  });

  readonly currentUser = computed(() => ({
    publicId: this.stateSignal().userPublicId,
    username: this.stateSignal().username,
    roles: this.stateSignal().roles,
    permissions: this.stateSignal().permissions,
  }));

  readonly accessToken = computed(() => this.stateSignal().accessToken);
  readonly refreshToken = computed(() => this.stateSignal().refreshToken);
  readonly roles = computed(() => this.stateSignal().roles);
  readonly permissions = computed(() => this.stateSignal().permissions);

  get currentState(): AuthState {
    return this.stateSignal();
  }

  setState(state: AuthState): void {
    this.stateSignal.set(state);
    this.storage.saveState(state);
  }

  clearAuth(): void {
    const empty = createInitialAuthState();
    this.stateSignal.set(empty);
    this.storage.clearState();
  }

  hasPermission(permission: PermissionName | PermissionName[]): boolean {
    const userPermissions = this.stateSignal().permissions;
    if (Array.isArray(permission)) {
      return permission.some((p) => userPermissions.includes(p));
    }
    return userPermissions.includes(permission);
  }

  hasDashboardAccess(): boolean {
    const perms = this.stateSignal().permissions;
    return perms.includes('DASHBOARD_READ' as PermissionName) || perms.includes('DASHBOARD_VIEW' as PermissionName);
  }

  hasAnyPermission(...permissions: PermissionName[]): boolean {
    return permissions.some((p) => this.stateSignal().permissions.includes(p));
  }

  hasAllPermissions(...permissions: PermissionName[]): boolean {
    return permissions.every((p) => this.stateSignal().permissions.includes(p));
  }
}

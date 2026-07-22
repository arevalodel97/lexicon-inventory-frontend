import { Injectable, inject } from '@angular/core';
import { signal } from '@angular/core';
import type { UserResponse, CreateUserRequest, UpdateUserRequest, UserQueryParams, TemporaryPermissionResponse, CreateTemporaryPermissionRequest, ApiId } from 'api-contracts';
import { UsersApiClient } from 'api-client';
import {
  createInitialLoadState,
  createInitialPaginationState,
  setLoading,
  setSuccess,
  setError,
  mapPageResponseToState,
} from 'shared';
import { firstValueFrom } from 'rxjs';
import type { UsersListState, UserDetailState, UserFormState } from '../domain/users.models';

@Injectable({ providedIn: 'root' })
export class UsersStore {
  private readonly apiClient = inject(UsersApiClient);

  private readonly listSignal = signal<UsersListState>({
    data: createInitialLoadState(),
    pagination: createInitialPaginationState(),
    filters: {},
  });

  private readonly detailSignal = signal<UserDetailState>({
    data: createInitialLoadState(),
    temporaryPermissions: createInitialLoadState(),
  });

  private readonly formSignal = signal<UserFormState>({
    isSubmitting: false,
    error: null,
  });

  readonly list = this.listSignal.asReadonly();
  readonly detail = this.detailSignal.asReadonly();
  readonly form = this.formSignal.asReadonly();

  async loadUsers(params: UserQueryParams = {}): Promise<void> {
    this.listSignal.update((s) => ({
      ...s,
      data: setLoading(s.data),
      filters: params,
    }));
    try {
      const response = await firstValueFrom(this.apiClient.findAll(params));
      this.listSignal.update((s) => ({
        ...s,
        data: setSuccess(s.data, response.content),
        pagination: mapPageResponseToState(response),
      }));
    } catch {
      this.listSignal.update((s) => ({
        ...s,
        data: setError(s.data, 'errors.GENERIC'),
      }));
    }
  }

  async loadUser(publicId: string): Promise<void> {
    this.detailSignal.update((s) => ({
      ...s,
      data: setLoading(s.data),
    }));
    try {
      const data = await firstValueFrom(this.apiClient.findById(publicId));
      this.detailSignal.update((s) => ({
        ...s,
        data: setSuccess(s.data, data),
      }));
    } catch {
      this.detailSignal.update((s) => ({
        ...s,
        data: setError(s.data, 'errors.GENERIC'),
      }));
    }
  }

  async loadTemporaryPermissions(userPublicId: string): Promise<void> {
    this.detailSignal.update((s) => ({
      ...s,
      temporaryPermissions: setLoading(s.temporaryPermissions),
    }));
    try {
      const data = await firstValueFrom(this.apiClient.findTemporaryPermissions(userPublicId));
      this.detailSignal.update((s) => ({
        ...s,
        temporaryPermissions: setSuccess(s.temporaryPermissions, data),
      }));
    } catch {
      this.detailSignal.update((s) => ({
        ...s,
        temporaryPermissions: setError(s.temporaryPermissions, 'errors.GENERIC'),
      }));
    }
  }

  async createUser(request: CreateUserRequest): Promise<UserResponse | null> {
    this.formSignal.set({ isSubmitting: true, error: null });
    try {
      const response = await firstValueFrom(this.apiClient.create(request));
      this.formSignal.set({ isSubmitting: false, error: null });
      return response;
    } catch {
      this.formSignal.set({ isSubmitting: false, error: 'errors.GENERIC' });
      return null;
    }
  }

  async updateUser(publicId: string, request: UpdateUserRequest): Promise<UserResponse | null> {
    this.formSignal.set({ isSubmitting: true, error: null });
    try {
      const response = await firstValueFrom(this.apiClient.update(publicId, request));
      this.formSignal.set({ isSubmitting: false, error: null });
      return response;
    } catch {
      this.formSignal.set({ isSubmitting: false, error: 'errors.GENERIC' });
      return null;
    }
  }

  async deleteUser(publicId: string): Promise<boolean> {
    try {
      await firstValueFrom(this.apiClient.delete(publicId));
      return true;
    } catch {
      return false;
    }
  }

  async toggleActive(publicId: string): Promise<UserResponse | null> {
    try {
      const response = await firstValueFrom(this.apiClient.toggleActive(publicId));
      return response;
    } catch {
      return null;
    }
  }

  async assignRoles(publicId: string, roleIds: ApiId[]): Promise<UserResponse | null> {
    try {
      const response = await firstValueFrom(this.apiClient.assignRoles(publicId, roleIds));
      return response;
    } catch {
      return null;
    }
  }

  async createTemporaryPermission(request: CreateTemporaryPermissionRequest): Promise<TemporaryPermissionResponse | null> {
    try {
      const response = await firstValueFrom(this.apiClient.createTemporaryPermission(request));
      return response;
    } catch {
      return null;
    }
  }

  async deleteTemporaryPermission(publicId: string): Promise<boolean> {
    try {
      await firstValueFrom(this.apiClient.deleteTemporaryPermission(publicId));
      return true;
    } catch {
      return false;
    }
  }

  resetDetail(): void {
    this.detailSignal.set({
      data: createInitialLoadState(),
      temporaryPermissions: createInitialLoadState(),
    });
  }
}

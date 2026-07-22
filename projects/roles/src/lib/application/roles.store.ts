import { Injectable, inject } from '@angular/core';
import { signal } from '@angular/core';
import type { RoleResponse, CreateRoleRequest, UpdateRoleRequest, RoleQueryParams } from 'api-contracts';
import { RolesApiClient } from 'api-client';
import {
  createInitialLoadState,
  createInitialPaginationState,
  setLoading,
  setSuccess,
  setError,
  mapPageResponseToState,
} from 'shared';
import { firstValueFrom } from 'rxjs';
import type { RolesListState, RoleDetailState, RoleFormState } from '../domain/roles.models';

@Injectable({ providedIn: 'root' })
export class RolesStore {
  private readonly apiClient = inject(RolesApiClient);

  private readonly listSignal = signal<RolesListState>({
    data: createInitialLoadState(),
    pagination: createInitialPaginationState(),
    filters: {},
  });

  private readonly detailSignal = signal<RoleDetailState>({
    data: createInitialLoadState(),
  });

  private readonly formSignal = signal<RoleFormState>({
    isSubmitting: false,
    error: null,
  });

  readonly list = this.listSignal.asReadonly();
  readonly detail = this.detailSignal.asReadonly();
  readonly form = this.formSignal.asReadonly();

  async loadRoles(params: RoleQueryParams = {}): Promise<void> {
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

  async loadAllRoles(): Promise<void> {
    this.listSignal.update((s) => ({
      ...s,
      data: setLoading(s.data),
    }));
    try {
      const response = await firstValueFrom(this.apiClient.findAllAll());
      this.listSignal.update((s) => ({
        ...s,
        data: setSuccess(s.data, response),
        pagination: createInitialPaginationState(),
      }));
    } catch {
      this.listSignal.update((s) => ({
        ...s,
        data: setError(s.data, 'errors.GENERIC'),
      }));
    }
  }

  async loadRole(publicId: string): Promise<void> {
    this.detailSignal.update((s) => ({
      data: setLoading(s.data),
    }));
    try {
      const data = await firstValueFrom(this.apiClient.findById(publicId));
      this.detailSignal.update((s) => ({
        data: setSuccess(s.data, data),
      }));
    } catch {
      this.detailSignal.update((s) => ({
        data: setError(s.data, 'errors.GENERIC'),
      }));
    }
  }

  async createRole(request: CreateRoleRequest): Promise<RoleResponse | null> {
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

  async updateRole(publicId: string, request: UpdateRoleRequest): Promise<RoleResponse | null> {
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

  async deleteRole(publicId: string): Promise<boolean> {
    try {
      await firstValueFrom(this.apiClient.delete(publicId));
      return true;
    } catch {
      return false;
    }
  }

  resetDetail(): void {
    this.detailSignal.set({ data: createInitialLoadState() });
  }
}

import { Injectable, inject } from '@angular/core';
import { signal } from '@angular/core';
import type { PermissionQueryParams } from 'api-contracts';
import { PermissionsApiClient } from 'api-client';
import {
  createInitialLoadState,
  createInitialPaginationState,
  setLoading,
  setSuccess,
  setError,
  mapPageResponseToState,
} from 'shared';
import { firstValueFrom } from 'rxjs';
import type { PermissionsListState } from '../domain/permissions.models';

@Injectable({ providedIn: 'root' })
export class PermissionsStore {
  private readonly apiClient = inject(PermissionsApiClient);

  private readonly listSignal = signal<PermissionsListState>({
    data: createInitialLoadState(),
    pagination: createInitialPaginationState(),
    filters: {},
  });

  readonly list = this.listSignal.asReadonly();

  async loadPermissions(params: PermissionQueryParams = {}): Promise<void> {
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

  async loadAllPermissions(): Promise<void> {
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
}

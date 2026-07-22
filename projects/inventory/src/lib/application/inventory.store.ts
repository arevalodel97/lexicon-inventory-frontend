import { Injectable, inject } from '@angular/core';
import { signal } from '@angular/core';
import type { InventoryMovementResponse, CreateInventoryMovementRequest, InventoryMovementQueryParams } from 'api-contracts';
import { InventoryApiClient } from 'api-client';
import {
  createInitialLoadState,
  createInitialPaginationState,
  setLoading,
  setSuccess,
  setError,
  mapPageResponseToState,
} from 'shared';
import { firstValueFrom } from 'rxjs';
import type { InventoryListState, MovementDetailState, MovementFormState, MovementActionState } from '../domain/inventory.models';

@Injectable({ providedIn: 'root' })
export class InventoryStore {
  private readonly apiClient = inject(InventoryApiClient);

  private readonly listSignal = signal<InventoryListState>({
    data: createInitialLoadState(),
    pagination: createInitialPaginationState(),
    filters: {},
  });

  private readonly detailSignal = signal<MovementDetailState>({
    data: createInitialLoadState(),
  });

  private readonly formSignal = signal<MovementFormState>({
    isSubmitting: false,
    error: null,
  });

  private readonly actionSignal = signal<MovementActionState>({
    isProcessing: false,
    error: null,
  });

  readonly list = this.listSignal.asReadonly();
  readonly detail = this.detailSignal.asReadonly();
  readonly form = this.formSignal.asReadonly();
  readonly action = this.actionSignal.asReadonly();

  async loadMovements(params: InventoryMovementQueryParams = {}): Promise<void> {
    this.listSignal.update((s) => ({
      ...s,
      data: setLoading(s.data),
      filters: params,
    }));
    try {
      const response = await firstValueFrom(this.apiClient.findMovements(params));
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

  async loadMovement(publicId: string): Promise<void> {
    this.detailSignal.update((s) => ({
      data: setLoading(s.data),
    }));
    try {
      const data = await firstValueFrom(this.apiClient.findMovementById(publicId));
      this.detailSignal.update((s) => ({
        data: setSuccess(s.data, data),
      }));
    } catch {
      this.detailSignal.update((s) => ({
        data: setError(s.data, 'errors.GENERIC'),
      }));
    }
  }

  async createMovement(request: CreateInventoryMovementRequest): Promise<InventoryMovementResponse | null> {
    this.formSignal.set({ isSubmitting: true, error: null });
    try {
      const response = await firstValueFrom(this.apiClient.createMovement(request));
      this.formSignal.set({ isSubmitting: false, error: null });
      return response;
    } catch {
      this.formSignal.set({ isSubmitting: false, error: 'errors.GENERIC' });
      return null;
    }
  }

  async confirmMovement(publicId: string): Promise<InventoryMovementResponse | null> {
    this.actionSignal.set({ isProcessing: true, error: null });
    try {
      const response = await firstValueFrom(this.apiClient.confirmMovement(publicId));
      this.actionSignal.set({ isProcessing: false, error: null });

      this.detailSignal.update((s) => ({
        data: s.data.data
          ? setSuccess(s.data, response)
          : s.data,
      }));

      return response;
    } catch {
      this.actionSignal.set({ isProcessing: false, error: 'errors.GENERIC' });
      return null;
    }
  }

  async cancelMovement(publicId: string): Promise<InventoryMovementResponse | null> {
    this.actionSignal.set({ isProcessing: true, error: null });
    try {
      const response = await firstValueFrom(this.apiClient.cancelMovement(publicId));
      this.actionSignal.set({ isProcessing: false, error: null });

      this.detailSignal.update((s) => ({
        data: s.data.data
          ? setSuccess(s.data, response)
          : s.data,
      }));

      return response;
    } catch {
      this.actionSignal.set({ isProcessing: false, error: 'errors.GENERIC' });
      return null;
    }
  }

  resetDetail(): void {
    this.detailSignal.set({ data: createInitialLoadState() });
  }
}

import { Injectable, inject } from '@angular/core';
import { signal } from '@angular/core';
import type { CategoryResponse, CreateCategoryRequest, UpdateCategoryRequest, CategoryQueryParams } from 'api-contracts';
import { CategoriesApiClient } from 'api-client';
import {
  createInitialLoadState,
  createInitialPaginationState,
  setLoading,
  setSuccess,
  setError,
  mapPageResponseToState,
} from 'shared';
import { firstValueFrom } from 'rxjs';
import type { CategoriesListState, CategoryDetailState, CategoryFormState } from '../domain/categories.models';

@Injectable({ providedIn: 'root' })
export class CategoriesStore {
  private readonly apiClient = inject(CategoriesApiClient);

  private readonly listSignal = signal<CategoriesListState>({
    data: createInitialLoadState(),
    pagination: createInitialPaginationState(),
    filters: {},
  });

  private readonly detailSignal = signal<CategoryDetailState>({
    data: createInitialLoadState(),
  });

  private readonly formSignal = signal<CategoryFormState>({
    isSubmitting: false,
    error: null,
  });

  readonly list = this.listSignal.asReadonly();
  readonly detail = this.detailSignal.asReadonly();
  readonly form = this.formSignal.asReadonly();

  async loadCategories(params: CategoryQueryParams = {}): Promise<void> {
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

  async loadAllCategories(): Promise<void> {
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

  async loadCategory(publicId: string): Promise<void> {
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

  async createCategory(request: CreateCategoryRequest): Promise<CategoryResponse | null> {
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

  async updateCategory(publicId: string, request: UpdateCategoryRequest): Promise<CategoryResponse | null> {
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

  async deleteCategory(publicId: string): Promise<boolean> {
    try {
      await firstValueFrom(this.apiClient.delete(publicId));
      return true;
    } catch {
      return false;
    }
  }

  async toggleActive(publicId: string): Promise<boolean> {
    try {
      await firstValueFrom(this.apiClient.toggleActive(publicId));
      return true;
    } catch {
      return false;
    }
  }

  resetDetail(): void {
    this.detailSignal.set({ data: createInitialLoadState() });
  }
}

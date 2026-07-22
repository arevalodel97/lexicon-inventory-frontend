import { Injectable, inject } from '@angular/core';
import { signal } from '@angular/core';
import type { ProductResponse, CreateProductRequest, UpdateProductRequest, ProductQueryParams } from 'api-contracts';
import { ProductsApiClient } from 'api-client';
import {
  createInitialLoadState,
  createInitialPaginationState,
  setLoading,
  setSuccess,
  setError,
  mapPageResponseToState,
} from 'shared';
import { firstValueFrom } from 'rxjs';
import type { ProductsListState, ProductDetailState, ProductFormState, BarcodeLookupState } from '../domain/products.models';

@Injectable({ providedIn: 'root' })
export class ProductsStore {
  private readonly apiClient = inject(ProductsApiClient);

  private readonly listSignal = signal<ProductsListState>({
    data: createInitialLoadState(),
    pagination: createInitialPaginationState(),
    filters: {},
  });

  private readonly detailSignal = signal<ProductDetailState>({
    data: createInitialLoadState(),
  });

  private readonly formSignal = signal<ProductFormState>({
    isSubmitting: false,
    error: null,
  });

  private readonly barcodeSignal = signal<BarcodeLookupState>({
    data: createInitialLoadState(),
    barcode: null,
  });

  readonly list = this.listSignal.asReadonly();
  readonly detail = this.detailSignal.asReadonly();
  readonly form = this.formSignal.asReadonly();
  readonly barcode = this.barcodeSignal.asReadonly();

  async loadProducts(params: ProductQueryParams = {}): Promise<void> {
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

  async loadProduct(publicId: string): Promise<void> {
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

  async lookupByBarcode(barcode: string): Promise<void> {
    this.barcodeSignal.set({ data: setLoading(createInitialLoadState()), barcode });
    try {
      const data = await firstValueFrom(this.apiClient.findByBarcode(barcode));
      this.barcodeSignal.set({
        data: setSuccess(createInitialLoadState(), data),
        barcode,
      });
    } catch {
      this.barcodeSignal.set({
        data: setError(createInitialLoadState(), 'errors.RESOURCE_NOT_FOUND'),
        barcode,
      });
    }
  }

  async createProduct(request: CreateProductRequest): Promise<ProductResponse | null> {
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

  async updateProduct(publicId: string, request: UpdateProductRequest): Promise<ProductResponse | null> {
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

  async deleteProduct(publicId: string): Promise<boolean> {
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

  resetBarcode(): void {
    this.barcodeSignal.set({ data: createInitialLoadState(), barcode: null });
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { PageResponse, ApiId } from 'api-contracts';
import type {
  ProductResponse,
  CreateProductRequest,
  UpdateProductRequest,
  ProductQueryParams,
} from 'api-contracts';
import { ApiClientBase } from './api-client-base';

@Injectable({ providedIn: 'root' })
export class ProductsApiClient extends ApiClientBase {
  private static readonly PATH = '/products';

  constructor() {
    const http = inject(HttpClient);
    super(http, ProductsApiClient.PATH);
  }

  findAll(params: ProductQueryParams = {}): Observable<PageResponse<ProductResponse>> {
    return this.http.get<PageResponse<ProductResponse>>(this.buildUrl(), {
      params: this.encodeParams({
        page: params.page,
        size: params.size,
        sortBy: params.sortBy,
        sortDirection: params.sortDirection,
        query: params.query,
        categoryPublicId: params.categoryPublicId,
        isActive: params.isActive,
        barcode: params.barcode,
      }),
    });
  }

  findById(publicId: ApiId): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(this.buildUrl(publicId));
  }

  findByBarcode(barcode: string): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(this.buildUrl(`barcode/${barcode}`));
  }

  create(request: CreateProductRequest): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(this.buildUrl(), request);
  }

  update(publicId: ApiId, request: UpdateProductRequest): Observable<ProductResponse> {
    return this.http.put<ProductResponse>(this.buildUrl(publicId), request);
  }

  delete(publicId: ApiId): Observable<void> {
    return this.http.delete<void>(this.buildUrl(publicId));
  }

  toggleActive(publicId: ApiId): Observable<void> {
    return this.http.patch<void>(this.buildUrl(`${publicId}/toggle-active`), {});
  }
}

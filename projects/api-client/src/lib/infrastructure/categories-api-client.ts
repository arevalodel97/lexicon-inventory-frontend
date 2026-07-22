import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { PageResponse, ApiId } from 'api-contracts';
import type {
  CategoryResponse,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  CategoryQueryParams,
} from 'api-contracts';
import { ApiClientBase } from './api-client-base';

@Injectable({ providedIn: 'root' })
export class CategoriesApiClient extends ApiClientBase {
  private static readonly PATH = '/categories';

  constructor() {
    const http = inject(HttpClient);
    super(http, CategoriesApiClient.PATH);
  }

  findAll(params: CategoryQueryParams = {}): Observable<PageResponse<CategoryResponse>> {
    return this.http.get<PageResponse<CategoryResponse>>(this.buildUrl(), {
      params: this.encodeParams({
        page: params.page,
        size: params.size,
        sortBy: params.sortBy,
        sortDirection: params.sortDirection,
        name: params.name,
        isActive: params.isActive,
        all: params.all,
      }),
    });
  }

  findAllAll(): Observable<CategoryResponse[]> {
    return this.http.get<CategoryResponse[]>(this.buildUrl(), {
      params: { all: 'true' },
    });
  }

  findById(publicId: ApiId): Observable<CategoryResponse> {
    return this.http.get<CategoryResponse>(this.buildUrl(publicId));
  }

  create(request: CreateCategoryRequest): Observable<CategoryResponse> {
    return this.http.post<CategoryResponse>(this.buildUrl(), request);
  }

  update(publicId: ApiId, request: UpdateCategoryRequest): Observable<CategoryResponse> {
    return this.http.put<CategoryResponse>(this.buildUrl(publicId), request);
  }

  delete(publicId: ApiId): Observable<void> {
    return this.http.delete<void>(this.buildUrl(publicId));
  }

  toggleActive(publicId: ApiId): Observable<void> {
    return this.http.patch<void>(this.buildUrl(`${publicId}/toggle-active`), {});
  }
}

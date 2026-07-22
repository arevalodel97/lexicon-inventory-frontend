import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { PageResponse, ApiId } from 'api-contracts';
import type {
  RoleResponse,
  CreateRoleRequest,
  UpdateRoleRequest,
  RoleQueryParams,
} from 'api-contracts';
import { ApiClientBase } from './api-client-base';

@Injectable({ providedIn: 'root' })
export class RolesApiClient extends ApiClientBase {
  private static readonly PATH = '/roles';

  constructor() {
    const http = inject(HttpClient);
    super(http, RolesApiClient.PATH);
  }

  findAll(params: RoleQueryParams = {}): Observable<PageResponse<RoleResponse>> {
    return this.http.get<PageResponse<RoleResponse>>(this.buildUrl(), {
      params: this.encodeParams({
        page: params.page,
        size: params.size,
        sortBy: params.sortBy,
        sortDirection: params.sortDirection,
      }),
    });
  }

  findAllAll(): Observable<RoleResponse[]> {
    return this.http.get<RoleResponse[]>(this.buildUrl(), {
      params: { all: 'true' },
    });
  }

  findById(publicId: ApiId): Observable<RoleResponse> {
    return this.http.get<RoleResponse>(this.buildUrl(publicId));
  }

  create(request: CreateRoleRequest): Observable<RoleResponse> {
    return this.http.post<RoleResponse>(this.buildUrl(), request);
  }

  update(publicId: ApiId, request: UpdateRoleRequest): Observable<RoleResponse> {
    return this.http.put<RoleResponse>(this.buildUrl(publicId), request);
  }

  delete(publicId: ApiId): Observable<void> {
    return this.http.delete<void>(this.buildUrl(publicId));
  }
}

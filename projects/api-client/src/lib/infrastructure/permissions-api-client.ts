import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { PageResponse } from 'api-contracts';
import type {
  PermissionResponse,
  PermissionQueryParams,
} from 'api-contracts';
import { ApiClientBase } from './api-client-base';

@Injectable({ providedIn: 'root' })
export class PermissionsApiClient extends ApiClientBase {
  private static readonly PATH = '/permissions';

  constructor() {
    const http = inject(HttpClient);
    super(http, PermissionsApiClient.PATH);
  }

  findAll(params: PermissionQueryParams = {}): Observable<PageResponse<PermissionResponse>> {
    return this.http.get<PageResponse<PermissionResponse>>(this.buildUrl(), {
      params: this.encodeParams({
        page: params.page,
        size: params.size,
        sortBy: params.sortBy,
        sortDirection: params.sortDirection,
      }),
    });
  }

  findAllAll(): Observable<PermissionResponse[]> {
    return this.http.get<PermissionResponse[]>(this.buildUrl(), {
      params: { all: 'true' },
    });
  }
}

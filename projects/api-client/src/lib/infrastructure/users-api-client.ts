import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { PageResponse, ApiId } from 'api-contracts';
import type {
  UserResponse,
  CreateUserRequest,
  UpdateUserRequest,
  AssignUserRolesRequest,
  CreateTemporaryPermissionRequest,
  TemporaryPermissionResponse,
  UserQueryParams,
} from 'api-contracts';
import { ApiClientBase } from './api-client-base';

@Injectable({ providedIn: 'root' })
export class UsersApiClient extends ApiClientBase {
  private static readonly PATH = '/users';

  constructor() {
    const http = inject(HttpClient);
    super(http, UsersApiClient.PATH);
  }

  findAll(params: UserQueryParams = {}): Observable<PageResponse<UserResponse>> {
    return this.http.get<PageResponse<UserResponse>>(this.buildUrl(), {
      params: this.encodeParams({
        page: params.page,
        size: params.size,
        sortBy: params.sortBy,
        sortDirection: params.sortDirection,
        username: params.username,
        email: params.email,
        isActive: params.isActive,
        roleName: params.roleName,
      }),
    });
  }

  findById(publicId: ApiId): Observable<UserResponse> {
    return this.http.get<UserResponse>(this.buildUrl(publicId));
  }

  create(request: CreateUserRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>(this.buildUrl(), request);
  }

  update(publicId: ApiId, request: UpdateUserRequest): Observable<UserResponse> {
    return this.http.put<UserResponse>(this.buildUrl(publicId), request);
  }

  delete(publicId: ApiId): Observable<void> {
    return this.http.delete<void>(this.buildUrl(publicId));
  }

  toggleActive(publicId: ApiId): Observable<UserResponse> {
    return this.http.patch<UserResponse>(this.buildUrl(`${publicId}/toggle-active`), {});
  }

  assignRoles(publicId: ApiId, roleIds: AssignUserRolesRequest): Observable<UserResponse> {
    return this.http.put<UserResponse>(this.buildUrl(`${publicId}/roles`), roleIds);
  }

  createTemporaryPermission(request: CreateTemporaryPermissionRequest): Observable<TemporaryPermissionResponse> {
    return this.http.post<TemporaryPermissionResponse>(
      this.buildUrl(`${request.userPublicId}/temporary-permissions`),
      request
    );
  }

  deleteTemporaryPermission(publicId: ApiId): Observable<void> {
    return this.http.delete<void>(this.buildUrl(`temporary-permissions/${publicId}`));
  }

  findTemporaryPermissions(userPublicId: ApiId): Observable<TemporaryPermissionResponse[]> {
    return this.http.get<TemporaryPermissionResponse[]>(
      this.buildUrl(`${userPublicId}/temporary-permissions`)
    );
  }
}

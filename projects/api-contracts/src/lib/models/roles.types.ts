import type { ApiId, PaginationParams } from './shared.types';

export interface RolePermissionSummary {
  publicId: ApiId;
  name: string;
}

export interface RoleResponse {
  publicId: ApiId;
  name: string;
  description: string;
  permissions: RolePermissionSummary[];
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  permissionPublicIds: ApiId[];
}

export interface UpdateRoleRequest {
  description?: string;
  permissionPublicIds: ApiId[];
}

export interface RoleQueryParams extends PaginationParams {}

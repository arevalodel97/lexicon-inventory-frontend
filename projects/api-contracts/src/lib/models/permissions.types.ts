import type { ApiId, PaginationParams } from './shared.types';

export interface PermissionResponse {
  publicId: ApiId;
  name: string;
  description: string;
}

export interface PermissionQueryParams extends PaginationParams {}

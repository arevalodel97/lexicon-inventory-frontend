import type { ApiId, PaginationParams } from './shared.types';

export interface CategoryResponse {
  publicId: ApiId;
  name: string;
  description: string;
  isActive: boolean;
  productCount: number;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
}

export interface UpdateCategoryRequest {
  name: string;
  description?: string;
}

export interface CategoryQueryParams extends PaginationParams {
  name?: string;
  isActive?: boolean;
  all?: boolean;
}

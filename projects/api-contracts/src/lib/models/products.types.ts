import type { ApiId, IsoDateTimeString, PaginationParams } from './shared.types';

export interface ProductResponse {
  publicId: ApiId;
  name: string;
  sku: string;
  barcode: string;
  description: string;
  categoryPublicId: ApiId;
  categoryName: string;
  unitOfMeasure: string;
  unitPrice: number;
  isActive: boolean;
  minimumStock: number;
  currentStock: number;
  createdAt: IsoDateTimeString;
}

export interface CreateProductRequest {
  name: string;
  sku: string;
  barcode?: string;
  description?: string;
  categoryPublicId: ApiId;
  unitOfMeasure: string;
  unitPrice: number;
  minimumStock: number;
}

export interface UpdateProductRequest {
  name?: string;
  barcode?: string;
  description?: string;
  categoryPublicId?: ApiId;
  unitOfMeasure?: string;
  unitPrice?: number;
  minimumStock?: number;
}

export interface ProductQueryParams extends PaginationParams {
  query?: string;
  categoryPublicId?: string;
  isActive?: boolean;
  barcode?: string;
}

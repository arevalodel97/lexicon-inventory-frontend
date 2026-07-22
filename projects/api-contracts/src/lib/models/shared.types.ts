// DO NOT EDIT - Generated contract types matching backend API
// Regenerate if backend contract changes

export type ApiId = string;
export type IsoDateTimeString = string;
export type JwtTokenString = string;

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ErrorResponse {
  timestamp: IsoDateTimeString;
  status: number;
  errorCode: string;
  message: string;
  path: string;
  correlationId: string | null;
  details: ValidationErrorDetail[] | null;
}

export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'AUTHENTICATION_ERROR'
  | 'AUTHENTICATION_REQUIRED'
  | 'ACCESS_DENIED'
  | 'RESOURCE_NOT_FOUND'
  | 'USERNAME_TAKEN'
  | 'EMAIL_TAKEN'
  | 'INSUFFICIENT_STOCK'
  | 'INVALID_MOVEMENT_STATUS'
  | 'INVALID_MOVEMENT_TYPE'
  | 'INTERNAL_ERROR';

export type PermissionName =
  | 'PRODUCT_READ'
  | 'PRODUCT_CREATE'
  | 'PRODUCT_UPDATE'
  | 'PRODUCT_DELETE'
  | 'CATEGORY_READ'
  | 'CATEGORY_CREATE'
  | 'CATEGORY_UPDATE'
  | 'CATEGORY_DELETE'
  | 'INVENTORY_READ'
  | 'INVENTORY_CREATE'
  | 'INVENTORY_CONFIRM'
  | 'INVENTORY_CANCEL'
  | 'USER_READ'
  | 'USER_CREATE'
  | 'USER_UPDATE'
  | 'USER_DELETE'
  | 'ROLE_READ'
  | 'ROLE_CREATE'
  | 'ROLE_UPDATE'
  | 'ROLE_DELETE'
  | 'PERMISSION_READ'
  | 'TEMP_PERMISSION_GRANT'
  | 'TEMP_PERMISSION_REVOKE'
  | 'DASHBOARD_VIEW'
  | 'DASHBOARD_READ';

export type SortDirection = 'ASC' | 'DESC';

export interface PaginationParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: SortDirection;
}

export const API_BASE_URL = 'http://localhost:8080';
export const API_PREFIX = '/api/v1';
export const WS_ENDPOINT = '/ws';

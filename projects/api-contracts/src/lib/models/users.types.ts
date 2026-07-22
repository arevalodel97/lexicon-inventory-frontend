import type { ApiId, IsoDateTimeString, PaginationParams } from './shared.types';

export interface UserRoleSummary {
  publicId: ApiId;
  name: string;
}

export interface UserResponse {
  publicId: ApiId;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  isLocked: boolean;
  roles: UserRoleSummary[];
  createdAt: IsoDateTimeString;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  rolePublicIds: ApiId[];
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
}

export type AssignUserRolesRequest = ApiId[];

export interface CreateTemporaryPermissionRequest {
  userPublicId: ApiId;
  permissionPublicId: ApiId;
  startDate: IsoDateTimeString;
  endDate: IsoDateTimeString;
  reason: string;
}

export interface TemporaryPermissionResponse {
  publicId: ApiId;
  userPublicId: ApiId;
  permissionPublicId: ApiId;
  permissionName: string;
  startDate: IsoDateTimeString;
  endDate: IsoDateTimeString;
  reason: string;
  isActive: boolean;
}

export interface UserQueryParams extends PaginationParams {
  username?: string;
  email?: string;
  isActive?: boolean;
  roleName?: string;
}

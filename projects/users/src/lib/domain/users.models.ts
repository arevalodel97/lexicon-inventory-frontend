import type { UserResponse, TemporaryPermissionResponse, UserQueryParams } from 'api-contracts';
import type { LoadState, PaginationState } from 'shared';

export interface UsersListState {
  data: LoadState<UserResponse[]>;
  pagination: PaginationState;
  filters: UserQueryParams;
}

export interface UserDetailState {
  data: LoadState<UserResponse | null>;
  temporaryPermissions: LoadState<TemporaryPermissionResponse[]>;
}

export interface UserFormState {
  isSubmitting: boolean;
  error: string | null;
}

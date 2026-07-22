import type { RoleResponse, RoleQueryParams } from 'api-contracts';
import type { LoadState, PaginationState } from 'shared';

export interface RolesListState {
  data: LoadState<RoleResponse[]>;
  pagination: PaginationState;
  filters: RoleQueryParams;
}

export interface RoleDetailState {
  data: LoadState<RoleResponse | null>;
}

export interface RoleFormState {
  isSubmitting: boolean;
  error: string | null;
}

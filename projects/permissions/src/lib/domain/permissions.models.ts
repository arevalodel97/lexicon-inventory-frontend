import type { PermissionResponse, PermissionQueryParams } from 'api-contracts';
import type { LoadState, PaginationState } from 'shared';

export interface PermissionsListState {
  data: LoadState<PermissionResponse[]>;
  pagination: PaginationState;
  filters: PermissionQueryParams;
}

import type { InventoryMovementResponse, InventoryMovementQueryParams } from 'api-contracts';
import type { LoadState, PaginationState } from 'shared';

export interface InventoryListState {
  data: LoadState<InventoryMovementResponse[]>;
  pagination: PaginationState;
  filters: InventoryMovementQueryParams;
}

export interface MovementDetailState {
  data: LoadState<InventoryMovementResponse | null>;
}

export interface MovementFormState {
  isSubmitting: boolean;
  error: string | null;
}

export interface MovementActionState {
  isProcessing: boolean;
  error: string | null;
}

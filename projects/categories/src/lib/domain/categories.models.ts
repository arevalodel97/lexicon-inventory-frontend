import type { CategoryResponse, CategoryQueryParams } from 'api-contracts';
import type { LoadState, PaginationState } from 'shared';

export interface CategoriesListState {
  data: LoadState<CategoryResponse[]>;
  pagination: PaginationState;
  filters: CategoryQueryParams;
}

export interface CategoryDetailState {
  data: LoadState<CategoryResponse | null>;
}

export interface CategoryFormState {
  isSubmitting: boolean;
  error: string | null;
}

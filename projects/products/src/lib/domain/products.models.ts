import type { ProductResponse, ProductQueryParams } from 'api-contracts';
import type { LoadState, PaginationState } from 'shared';

export interface ProductsListState {
  data: LoadState<ProductResponse[]>;
  pagination: PaginationState;
  filters: ProductQueryParams;
}

export interface ProductDetailState {
  data: LoadState<ProductResponse | null>;
}

export interface ProductFormState {
  isSubmitting: boolean;
  error: string | null;
}

export interface BarcodeLookupState {
  data: LoadState<ProductResponse | null>;
  barcode: string | null;
}

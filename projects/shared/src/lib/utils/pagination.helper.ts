import type { PageResponse, PaginationParams, SortDirection } from 'api-contracts';

export interface PaginationState {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  sortBy?: string;
  sortDirection?: SortDirection;
}

export function createInitialPaginationState(): PaginationState {
  return {
    page: 0,
    size: 20,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
    sortBy: undefined,
    sortDirection: undefined,
  };
}

export function mapPageResponseToState<T>(response: PageResponse<T>): PaginationState {
  return {
    page: response.page,
    size: response.size,
    totalElements: response.totalElements,
    totalPages: response.totalPages,
    first: response.first,
    last: response.last,
  };
}

export function buildQueryParams(state: PaginationState): PaginationParams {
  const params: PaginationParams = {
    page: state.page,
    size: state.size,
  };
  if (state.sortBy) {
    params.sortBy = state.sortBy;
  }
  if (state.sortDirection) {
    params.sortDirection = state.sortDirection;
  }
  return params;
}

export function nextPage(state: PaginationState): PaginationState {
  if (state.last) return state;
  return { ...state, page: state.page + 1 };
}

export function previousPage(state: PaginationState): PaginationState {
  if (state.first) return state;
  return { ...state, page: state.page - 1 };
}

export function goToPage(state: PaginationState, page: number): PaginationState {
  if (page < 0 || page >= state.totalPages) return state;
  return { ...state, page };
}

export function changePageSize(state: PaginationState, size: number): PaginationState {
  return { ...state, page: 0, size };
}

export function changeSort(state: PaginationState, sortBy: string, sortDirection?: SortDirection): PaginationState {
  const newDirection: SortDirection =
    state.sortBy === sortBy && state.sortDirection === 'ASC' ? 'DESC' : 'ASC';
  return {
    ...state,
    page: 0,
    sortBy,
    sortDirection: sortDirection ?? newDirection,
  };
}

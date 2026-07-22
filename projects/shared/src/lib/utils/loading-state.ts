export type LoadingStatus = 'idle' | 'loading' | 'success' | 'error';

export interface LoadState<T> {
  status: LoadingStatus;
  data: T | null;
  error: string | null;
}

export function createInitialLoadState<T>(): LoadState<T> {
  return { status: 'idle', data: null, error: null };
}

export function setLoading<T>(_state: LoadState<T>): LoadState<T> {
  return { status: 'loading', data: null, error: null };
}

export function setSuccess<T>(_state: LoadState<T>, data: T): LoadState<T> {
  return { status: 'success', data, error: null };
}

export function setError<T>(_state: LoadState<T>, error: string): LoadState<T> {
  return { status: 'error', data: null, error };
}

export function setIdle<T>(previous: LoadState<T>): LoadState<T> {
  return { ...previous, status: 'idle' };
}

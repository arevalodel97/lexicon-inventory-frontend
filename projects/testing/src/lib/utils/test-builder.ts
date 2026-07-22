import type { AuthState } from 'auth';
import { createInitialAuthState } from 'auth';

export function buildAuthState(overrides: Partial<AuthState> = {}): AuthState {
  return {
    ...createInitialAuthState(),
    accessToken: 'test-token',
    refreshToken: 'test-refresh',
    tokenType: 'Bearer',
    expiresIn: 900000,
    userPublicId: 'user-1',
    username: 'testuser',
    roles: ['ADMIN'],
    permissions: ['PRODUCT_READ', 'INVENTORY_CREATE'],
    expiresAt: new Date(Date.now() + 900000).toISOString(),
    ...overrides,
  };
}

export function buildPageResponse<T>(content: T[], overrides: Partial<{
  page: number; size: number; totalElements: number; totalPages: number; first: boolean; last: boolean;
}> = {}): { content: T[]; page: number; size: number; totalElements: number; totalPages: number; first: boolean; last: boolean } {
  const size = overrides.size ?? content.length;
  return {
    content,
    page: overrides.page ?? 0,
    size,
    totalElements: overrides.totalElements ?? content.length,
    totalPages: overrides.totalPages ?? Math.max(1, Math.ceil(content.length / size)),
    first: overrides.first ?? true,
    last: overrides.last ?? true,
  };
}

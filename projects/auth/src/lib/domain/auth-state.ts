import type { ApiId, JwtTokenString, IsoDateTimeString } from 'api-contracts';

export interface AuthState {
  accessToken: JwtTokenString;
  refreshToken: JwtTokenString;
  tokenType: 'Bearer';
  expiresIn: number;
  userPublicId: ApiId;
  username: string;
  roles: string[];
  permissions: string[];
  expiresAt: IsoDateTimeString;
}

export const AUTH_STORAGE_KEY = 'lexicon_auth_state';

export function createInitialAuthState(): AuthState {
  return {
    accessToken: '',
    refreshToken: '',
    tokenType: 'Bearer',
    expiresIn: 0,
    userPublicId: '',
    username: '',
    roles: [],
    permissions: [],
    expiresAt: '',
  };
}

export function isAuthState(value: unknown): value is AuthState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state['accessToken'] === 'string' &&
    typeof state['refreshToken'] === 'string' &&
    typeof state['userPublicId'] === 'string' &&
    typeof state['username'] === 'string' &&
    Array.isArray(state['roles']) &&
    Array.isArray(state['permissions'])
  );
}

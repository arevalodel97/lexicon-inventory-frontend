import type { ApiId, IsoDateTimeString, JwtTokenString } from './shared.types';

export interface AuthLoginRequest {
  username: string;
  password: string;
}

export interface AuthLoginResponse {
  accessToken: JwtTokenString;
  refreshToken: JwtTokenString;
  tokenType: 'Bearer';
  expiresIn: number;
  userPublicId: ApiId;
  username: string;
  roles: string[];
  permissions: string[];
}

export interface AuthRegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthRefreshRequest {
  refreshToken: JwtTokenString;
}

export interface AuthRefreshResponse {
  accessToken: JwtTokenString;
  refreshToken: JwtTokenString;
  tokenType: 'Bearer';
  expiresIn: number;
}

export interface AuthLogoutRequest {
  refreshToken: JwtTokenString;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface StoredAuthState {
  accessToken: JwtTokenString;
  refreshToken: JwtTokenString;
  expiresIn: number;
  tokenType: 'Bearer';
  userPublicId: ApiId;
  username: string;
  roles: string[];
  permissions: string[];
  expiresAt: IsoDateTimeString;
}

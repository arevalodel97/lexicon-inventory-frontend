import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type {
  AuthLoginRequest,
  AuthLoginResponse,
  AuthRegisterRequest,
  AuthRefreshRequest,
  AuthRefreshResponse,
  AuthLogoutRequest,
  ChangePasswordRequest,
} from 'api-contracts';
import { ApiClientBase } from './api-client-base';

@Injectable({ providedIn: 'root' })
export class AuthApiClient extends ApiClientBase {
  private static readonly PATH = '/auth';

  constructor() {
    const http = inject(HttpClient);
    super(http, AuthApiClient.PATH);
  }

  login(request: AuthLoginRequest): Observable<AuthLoginResponse> {
    return this.http.post<AuthLoginResponse>(this.buildUrl('login'), request);
  }

  register(request: AuthRegisterRequest): Observable<void> {
    return this.http.post<void>(this.buildUrl('register'), request);
  }

  refresh(request: AuthRefreshRequest): Observable<AuthRefreshResponse> {
    return this.http.post<AuthRefreshResponse>(this.buildUrl('refresh'), request);
  }

  logout(request: AuthLogoutRequest): Observable<void> {
    return this.http.post<void>(this.buildUrl('logout'), request);
  }

  changePassword(request: ChangePasswordRequest): Observable<void> {
    return this.http.post<void>(this.buildUrl('change-password'), request);
  }
}

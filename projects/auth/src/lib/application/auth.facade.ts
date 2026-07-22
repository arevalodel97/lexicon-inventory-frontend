import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, firstValueFrom, map, tap, throwError, Subject, of } from 'rxjs';
import type { AuthLoginRequest, AuthLoginResponse, AuthRegisterRequest, AuthRefreshRequest, ChangePasswordRequest } from 'api-contracts';
import type { AuthState } from '../domain/auth-state';
import { AuthStore } from './auth.store';
import { AuthApiClient } from 'api-client';

@Injectable({ providedIn: 'root' })
export class AuthFacade {
  private readonly store = inject(AuthStore);
  private readonly apiClient = inject(AuthApiClient);
  private readonly router = inject(Router);

  private refreshSubject = new Subject<AuthState | null>();
  private isRefreshing = false;

  get isAuthenticated(): boolean {
    return this.store.isAuthenticated();
  }

  get currentUser() {
    return this.store.currentUser();
  }

  get permissions(): string[] {
    return this.store.permissions();
  }

  login(request: AuthLoginRequest): Promise<AuthLoginResponse> {
    return firstValueFrom(
      this.apiClient.login(request).pipe(
        tap((response) => {
          const state = this.mapLoginToState(response);
          this.store.setState(state);
        })
      )
    );
  }

  register(request: AuthRegisterRequest): Promise<void> {
    return firstValueFrom(this.apiClient.register(request));
  }

  logout(): Observable<void> {
    const refreshToken = this.store.refreshToken();
    this.store.clearAuth();
    this.router.navigate(['/auth/login']);
    if (refreshToken) {
      return this.apiClient.logout({ refreshToken }).pipe(
        catchError(() => of(void 0))
      );
    }
    return of(void 0);
  }

  changePassword(request: ChangePasswordRequest): Observable<void> {
    return this.apiClient.changePassword(request);
  }

  refreshAuth(): Observable<AuthState> {
    const refreshToken = this.store.refreshToken();
    if (!refreshToken) {
      this.store.clearAuth();
      return throwError(() => new Error('No refresh token available'));
    }

    if (this.isRefreshing) {
      return this.refreshSubject.pipe(
        map((state) => {
          if (state) return state;
          throw new Error('Refresh failed');
        })
      ) as Observable<AuthState>;
    }

    this.isRefreshing = true;
    this.refreshSubject = new Subject<AuthState | null>();

    const priorState = this.store.currentState;
    const request: AuthRefreshRequest = { refreshToken };
    return this.apiClient.refresh(request).pipe(
      tap((response) => {
        const state: AuthState = {
          ...priorState,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          tokenType: response.tokenType,
          expiresIn: response.expiresIn,
          expiresAt: new Date(Date.now() + response.expiresIn).toISOString(),
        };
        this.store.setState(state);
        this.refreshSubject.next(state);
      }),
      map(() => this.store.currentState),
      catchError((error) => {
        this.store.clearAuth();
        this.refreshSubject.next(null);
        return throwError(() => error);
      }),
      tap({
        finalize: () => {
          this.isRefreshing = false;
        },
      })
    );
  }

  hasPermission(permission: string): boolean {
    return this.store.hasPermission(permission as Parameters<typeof this.store.hasPermission>[0]);
  }

  hasDashboardAccess(): boolean {
    return this.store.hasDashboardAccess();
  }

  private mapLoginToState(response: AuthLoginResponse): AuthState {
    return {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      tokenType: response.tokenType,
      expiresIn: response.expiresIn,
      userPublicId: response.userPublicId,
      username: response.username,
      roles: response.roles,
      permissions: response.permissions,
      expiresAt: new Date(Date.now() + response.expiresIn).toISOString(),
    };
  }
}

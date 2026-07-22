import { Injectable } from '@angular/core';
import { AUTH_STORAGE_KEY, AuthState, isAuthState, createInitialAuthState } from '../domain/auth-state';

@Injectable({ providedIn: 'root' })
export class AuthStorageService {
  loadState(): AuthState {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return createInitialAuthState();
      const parsed: unknown = JSON.parse(raw);
      if (isAuthState(parsed)) return parsed;
      return createInitialAuthState();
    } catch {
      return createInitialAuthState();
    }
  }

  saveState(state: AuthState): void {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or unavailable - session-only mode
    }
  }

  clearState(): void {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Best effort
    }
  }
}

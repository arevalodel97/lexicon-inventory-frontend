import { Injectable, inject } from '@angular/core';
import { CanActivate, CanActivateChild, CanMatch, Router, UrlTree } from '@angular/router';
import { AuthStore } from './auth.store';
import type { PermissionName } from 'api-contracts';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild, CanMatch {
  private readonly store = inject(AuthStore);
  private readonly router = inject(Router);

  canActivate(): boolean | UrlTree {
    return this.checkAuth();
  }

  canActivateChild(): boolean | UrlTree {
    return this.checkAuth();
  }

  canMatch(): boolean | UrlTree {
    return this.checkAuth();
  }

  private checkAuth(): boolean | UrlTree {
    if (this.store.isAuthenticated()) {
      return true;
    }
    return this.router.createUrlTree(['/auth/login']);
  }
}

@Injectable({ providedIn: 'root' })
export class PermissionGuard implements CanActivate, CanActivateChild {
  private readonly store = inject(AuthStore);

  static withPermission(permission: PermissionName | PermissionName[]) {
    return () => {
      const store = inject(AuthStore);
      const router = inject(Router);
      if (store.hasPermission(permission)) return true;
      return router.createUrlTree(['/auth/login']);
    };
  }

  static forDashboard() {
    return () => {
      const store = inject(AuthStore);
      const router = inject(Router);
      if (store.hasDashboardAccess()) return true;
      return router.createUrlTree(['/auth/login']);
    };
  }

  canActivate(): boolean {
    return this.store.isAuthenticated();
  }

  canActivateChild(): boolean {
    return this.store.isAuthenticated();
  }
}

@Injectable({ providedIn: 'root' })
export class PublicOnlyGuard implements CanActivate {
  private readonly store = inject(AuthStore);
  private readonly router = inject(Router);

  canActivate(): boolean | UrlTree {
    if (!this.store.isAuthenticated()) {
      return true;
    }
    return this.router.createUrlTree(['/dashboard']);
  }
}

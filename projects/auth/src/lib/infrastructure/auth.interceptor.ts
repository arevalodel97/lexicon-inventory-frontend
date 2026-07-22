import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthStore } from '../application/auth.store';
import { AuthFacade } from '../application/auth.facade';

const AUTH_PATHS = ['/api/v1/auth/login', '/api/v1/auth/register', '/api/v1/auth/refresh'];

function isAuthPath(url: string): boolean {
  return AUTH_PATHS.some((path) => url.includes(path));
}

function parseAuthenticationRequired(error: HttpErrorResponse): boolean {
  const body = error.error;
  if (!body) return false;
  if (typeof body === 'string') {
    try { return JSON.parse(body)?.errorCode === 'AUTHENTICATION_REQUIRED'; } catch { return false; }
  }
  if (typeof body === 'object') {
    return (body as Record<string, unknown>)['errorCode'] === 'AUTHENTICATION_REQUIRED';
  }
  return false;
}

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const store = inject(AuthStore);
  const facade = inject(AuthFacade);

  if (isAuthPath(req.url)) {
    return next(req);
  }

  const token = store.accessToken();
  if (token && req.url.includes('/api/v1') && !req.headers.has('Authorization')) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthPath(req.url)) {
        if (parseAuthenticationRequired(error)) {
          facade.logout().subscribe();
          return throwError(() => error);
        }

        return facade.refreshAuth().pipe(
          switchMap(() => {
            const newToken = store.accessToken();
            if (newToken) {
              const newReq = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${newToken}`,
                },
              });
              return next(newReq);
            }
            facade.logout().subscribe();
            return throwError(() => error);
          }),
          catchError(() => {
            facade.logout().subscribe();
            return throwError(() => error);
          })
        );
      }
      return throwError(() => error);
    })
  );
};

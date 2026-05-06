import { inject } from '@angular/core';
import type { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, switchMap, throwError } from 'rxjs';
import { TokenService } from '../services/token.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const token = tokenService.getToken();

  const authedReq = token
    ? req.clone({ headers: req.headers.set('Authorization', `Bearer ${token}`) })
    : req;

  return next(authedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Only intercept 401s that aren't already a refresh call (avoid infinite loop)
      if (error.status !== 401 || req.url.includes('/api/auth/refresh')) {
        return throwError(() => error);
      }

      return tokenService.refresh().pipe(
        switchMap((newToken) => {
          const retried = req.clone({
            headers: req.headers.set('Authorization', `Bearer ${newToken}`),
          });
          return next(retried);
        }),
        catchError((refreshError: unknown) => {
          tokenService.clearToken();
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};

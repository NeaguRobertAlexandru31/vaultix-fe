import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { AuthService } from '@core/services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return from(auth.getAccessToken()).pipe(
    switchMap(token => {
      const hasAuth = req.headers.has('Authorization');
      const authReq = token && !hasAuth
        ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : req;

      return next(authReq).pipe(
        catchError(err => {
          if (err.status !== 401) return throwError(() => err);

          return from(auth.refreshAccessToken()).pipe(
            switchMap(newToken => {
              if (!newToken) {
                auth.signOut().then(() => router.navigate(['/login']));
                return throwError(() => err);
              }
              const retryReq = req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } });
              return next(retryReq);
            })
          );
        })
      );
    })
  );
};

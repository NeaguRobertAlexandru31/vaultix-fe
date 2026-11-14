import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { AuthService } from '@core/services/auth';

const forceLogout = (auth: AuthService, router: Router, err: unknown) => {
  auth.signOut().then(() => router.navigate(['/login']));
  return throwError(() => err);
};

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api')) return next(req);

  const auth = inject(AuthService);
  const router = inject(Router);

  return from(auth.getAccessToken()).pipe(
    catchError(err => forceLogout(auth, router, err)),
    switchMap(token => {
      if (!token) return forceLogout(auth, router, new Error('No token'));

      const authReq = req.headers.has('Authorization')
        ? req
        : req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

      return next(authReq).pipe(
        catchError(err => {
          if (err.status !== 401) return throwError(() => err);

          return from(auth.refreshAccessToken()).pipe(
            catchError(refreshErr => forceLogout(auth, router, refreshErr)),
            switchMap(newToken => {
              if (!newToken) return forceLogout(auth, router, err);
              const retryReq = req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } });
              return next(retryReq);
            })
          );
        })
      );
    })
  );
};

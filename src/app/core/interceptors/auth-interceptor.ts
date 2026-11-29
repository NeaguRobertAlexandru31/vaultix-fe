import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { AuthService } from '@core/services/auth';

// Logout forzato: usato quando il token non è recuperabile o il refresh fallisce.
const forceLogout = (auth: AuthService, router: Router, err: unknown) => {
  auth.signOut().then(() => router.navigate(['/login']));
  return throwError(() => err);
};

// Aggiunge automaticamente il JWT Cognito a ogni chiamata verso /api/*.
// Flusso: ottieni idToken → aggiungi header → se 401 → refresh → riprova una volta.
// Se il refresh fallisce → logout forzato.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Passa senza modifiche le chiamate non dirette al backend (es. /i18n/it.json)
  if (!req.url.startsWith('/api')) return next(req);

  const auth = inject(AuthService);
  const router = inject(Router);

  return from(auth.getIdToken()).pipe(
    catchError(err => forceLogout(auth, router, err)),
    switchMap(token => {
      if (!token) return forceLogout(auth, router, new Error('No token'));

      // Non sovrascrive Authorization se già presente (es. POST /auth/sync imposta il proprio)
      const authReq = req.headers.has('Authorization')
        ? req
        : req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

      return next(authReq).pipe(
        catchError(err => {
          // 401 = token scaduto → tenta refresh automatico (una sola volta)
          if (err.status !== 401) return throwError(() => err);

          return from(auth.refreshIdToken()).pipe(
            catchError(refreshErr => forceLogout(auth, router, refreshErr)),
            switchMap(newToken => {
              if (!newToken) return forceLogout(auth, router, err);
              const retryReq = req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } });
              return next(retryReq); // secondo tentativo con il token rinnovato
            })
          );
        })
      );
    })
  );
};

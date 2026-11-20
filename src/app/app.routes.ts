import { Routes } from '@angular/router';

import { authGuard } from '@core/guards/auth-guard';
import { publicGuard } from '@core/guards/public-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'login',
    canActivate: [publicGuard],
    loadComponent: () => import('./features/auth/pages/login/login').then(m => m.Login),
  },
  {
    path: 'register',
    canActivate: [publicGuard],
    loadComponent: () => import('./features/auth/pages/register/register').then(m => m.Register),
  },
  {
    path: 'confirm-email',
    canActivate: [publicGuard],
    loadComponent: () => import('./features/auth/pages/confirm-email/confirm-email').then(m => m.ConfirmEmail),
  },
  {
    path: 'forgot-password',
    canActivate: [publicGuard],
    loadComponent: () => import('./features/auth/pages/forgot-password/forgot-password').then(m => m.ForgotPassword),
  },
  {
    path: 'reset-password',
    canActivate: [publicGuard],
    loadComponent: () => import('./features/auth/pages/reset-password/reset-password').then(m => m.ResetPassword),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/shell/shell').then(m => m.Shell),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./features/home/home').then(m => m.Home),
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings').then(m => m.Settings),
      },
      {
        path: 'settings/mail-boxes/:id',
        loadComponent: () => import('./features/settings/pages/mail-box-detail/mail-box-detail').then(m => m.MailBoxDetail),
      },
      {
        path: 'invoices',
        loadComponent: () => import('./features/invoices/invoices').then(m => m.Invoices),
      },
      {
        path: 'invoices/:id',
        loadComponent: () => import('./features/invoices/pages/invoice-detail/invoice-detail').then(m => m.InvoiceDetail),
      },
    ],
  },
];

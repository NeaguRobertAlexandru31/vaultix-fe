import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';

import { AuthService } from '@core/services/auth';
import { Icon } from '@shared/components/icon/icon';
import { AppLogo } from '@shared/components/app-logo/app-logo';
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslocoDirective, Icon, AppLogo],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.authService.currentUser;
  readonly signingOut = signal(false);
  readonly Icon = Icon;

  readonly navItems = [
    { labelKey: 'nav.dashboard', path: '/home', icon: Icon.LayoutDashboard },
    { labelKey: 'nav.invoices', path: '/invoices', icon: Icon.FileText },
  ];

  readonly allRoutes = [
    ...this.navItems,
    { labelKey: 'nav.settings', path: '/settings' },
  ];

  private readonly routerEvent = toSignal(this.router.events, { initialValue: null });

  readonly activePath = computed(() => {
    void this.routerEvent();
    return this.router.url;
  });

  get userInitials(): string {
    return (this.user()?.email ?? '').slice(0, 2).toUpperCase();
  }

  async onSignOut(): Promise<void> {
    this.signingOut.set(true);
    await this.authService.signOut();
    await this.router.navigate(['/login']);
  }
}

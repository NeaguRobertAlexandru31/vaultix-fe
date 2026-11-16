import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { AuthService } from '@core/services/auth';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

@Component({
  selector: 'app-profile',
  imports: [TranslocoDirective, Button, Icon],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly signingOut = signal(false);
  readonly Icon = Icon;

  async onSignOut(): Promise<void> {
    this.signingOut.set(true);
    await this.authService.signOut();
    await this.router.navigate(['/login']);
  }
}

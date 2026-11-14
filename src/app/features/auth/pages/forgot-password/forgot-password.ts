import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { AuthService } from '@core/services/auth';
import { getCognitoErrorKey } from '@core/utils/cognito-errors';

@Component({
  selector: 'app-forgot-password',
  imports: [FormsModule, RouterLink, TranslocoDirective],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPassword {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly email = signal('');
  readonly loading = signal(false);
  readonly errorKey = signal('');

  async onSubmit(): Promise<void> {
    this.loading.set(true);
    this.errorKey.set('');
    try {
      await this.auth.resetPassword(this.email());
      await this.router.navigate(['/reset-password'], { queryParams: { email: this.email() } });
    } catch (err: unknown) {
      const code = (err as { name?: string }).name ?? '';
      this.errorKey.set(getCognitoErrorKey(code));
    } finally {
      this.loading.set(false);
    }
  }
}

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { AuthService } from '@core/services/auth';
import { getCognitoErrorKey } from '@core/utils/cognito-errors';

@Component({
  selector: 'app-confirm-email',
  imports: [FormsModule, TranslocoDirective],
  templateUrl: './confirm-email.html',
  styleUrl: './confirm-email.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmEmail {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly email = signal(this.route.snapshot.queryParamMap.get('email') ?? '');
  readonly code = signal('');
  readonly loading = signal(false);
  readonly resending = signal(false);
  readonly errorKey = signal('');

  async onSubmit(): Promise<void> {
    this.loading.set(true);
    this.errorKey.set('');
    try {
      await this.auth.confirmSignUp(this.email(), this.code());
      await this.router.navigate(['/login']);
    } catch (err: unknown) {
      const code = (err as { name?: string }).name ?? '';
      this.errorKey.set(getCognitoErrorKey(code));
    } finally {
      this.loading.set(false);
    }
  }

  async onResend(): Promise<void> {
    this.resending.set(true);
    try {
      await this.auth.resendCode(this.email());
    } finally {
      this.resending.set(false);
    }
  }
}

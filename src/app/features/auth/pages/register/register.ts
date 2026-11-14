import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { AuthService } from '@core/services/auth';
import { getCognitoErrorKey } from '@core/utils/cognito-errors';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, TranslocoDirective],
  templateUrl: './register.html',
  styleUrl: './register.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly email = signal('');
  readonly password = signal('');
  readonly confirmPassword = signal('');
  readonly showPassword = signal(false);
  readonly loading = signal(false);
  readonly errorKey = signal('');

  async onSubmit(): Promise<void> {
    if (this.password() !== this.confirmPassword()) {
      this.errorKey.set('auth.error.password_mismatch');
      return;
    }
    this.loading.set(true);
    this.errorKey.set('');
    try {
      await this.auth.signUp(this.email(), this.password());
      await this.router.navigate(['/confirm-email'], { queryParams: { email: this.email() } });
    } catch (err: unknown) {
      const code = (err as { name?: string }).name ?? '';
      this.errorKey.set(getCognitoErrorKey(code));
    } finally {
      this.loading.set(false);
    }
  }
}

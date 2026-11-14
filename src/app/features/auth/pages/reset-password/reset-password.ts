import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/services/auth';
import { getCognitoErrorKey } from '@core/utils/cognito-errors';
import { Icon } from '@shared/components/icon/icon';
import { AppLogo } from '@shared/components/app-logo/app-logo';

@Component({
  selector: 'app-reset-password',
  imports: [FormsModule, RouterLink, TranslocoDirective, Icon, AppLogo],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPassword {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly email = signal(this.route.snapshot.queryParamMap.get('email') ?? '');
  readonly code = signal('');
  readonly newPassword = signal('');
  readonly confirmPassword = signal('');
  readonly showPassword = signal(false);
  readonly loading = signal(false);
  readonly errorKey = signal('');

  readonly codeValid = computed(() => this.code().length === 6);
  readonly formValid = computed(
    () => this.codeValid() && this.newPassword().length > 0 && this.newPassword() === this.confirmPassword(),
  );

  readonly Icon = Icon;

  async onSubmit(): Promise<void> {
    if (this.newPassword() !== this.confirmPassword()) {
      this.errorKey.set('auth.error.password_mismatch');
      return;
    }
    this.loading.set(true);
    this.errorKey.set('');
    try {
      await this.auth.confirmResetPassword(this.email(), this.code(), this.newPassword());
      await this.router.navigate(['/login']);
    } catch (err: unknown) {
      const code = (err as { name?: string }).name ?? '';
      this.errorKey.set(getCognitoErrorKey(code));
    } finally {
      this.loading.set(false);
    }
  }
}

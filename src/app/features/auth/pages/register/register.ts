import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/services/auth';
import { getCognitoErrorKey } from '@core/utils/cognito-errors';
import { Icon } from '@shared/components/icon/icon';
import { AppLogo } from '@shared/components/app-logo/app-logo';
import { Button } from '@shared/components/button/button';
import { AppInput } from '@shared/components/input/input';

@Component({
  selector: 'app-register',
  imports: [RouterLink, TranslocoDirective, Icon, AppLogo, Button, AppInput],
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
  readonly loading = signal(false);
  readonly errorKey = signal('');
  readonly emailTouched = signal(false);

  readonly emailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email()));

  readonly emailState = computed(() => {
    if (!this.emailTouched()) return 'default' as const;
    return this.emailValid() ? 'valid' as const : 'error' as const;
  });

  readonly pwdHasMinLength = computed(() => this.password().length >= 8);
  readonly pwdHasLower = computed(() => /[a-z]/.test(this.password()));
  readonly pwdHasUpper = computed(() => /[A-Z]/.test(this.password()));
  readonly pwdHasNumber = computed(() => /[0-9]/.test(this.password()));
  readonly pwdHasSpecial = computed(() => /[^a-zA-Z0-9]/.test(this.password()));
  readonly pwdValid = computed(
    () =>
      this.pwdHasMinLength() &&
      this.pwdHasLower() &&
      this.pwdHasUpper() &&
      this.pwdHasNumber() &&
      this.pwdHasSpecial(),
  );

  readonly showPwdRequirements = computed(() => this.password().length > 0);

  readonly Icon = Icon;

  async onSubmit(): Promise<void> {
    this.emailTouched.set(true);
    if (!this.emailValid() || !this.pwdValid()) return;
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

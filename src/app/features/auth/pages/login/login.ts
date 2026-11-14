import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/services/auth';
import { getCognitoErrorKey } from '@core/utils/cognito-errors';
import { AppLogo } from '@shared/components/app-logo/app-logo';
import { Button } from '@shared/components/button/button';
import { AppInput } from '@shared/components/input/input';

@Component({
  selector: 'app-login',
  imports: [RouterLink, TranslocoDirective, AppLogo, Button, AppInput],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly email = signal('');
  readonly password = signal('');
  readonly rememberMe = signal(false);
  readonly loading = signal(false);
  readonly errorKey = signal('');
  readonly emailTouched = signal(false);

  readonly emailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email()));

  readonly emailState = computed(() => {
    if (!this.emailTouched()) return 'default' as const;
    return this.emailValid() ? 'valid' as const : 'error' as const;
  });

  async onSubmit(): Promise<void> {
    this.loading.set(true);
    this.errorKey.set('');
    try {
      await this.auth.signIn(this.email(), this.password(), this.rememberMe());
      await this.router.navigate(['/home']);
    } catch (err: unknown) {
      console.error('[Login] signIn error:', err);
      const code = (err as { name?: string }).name ?? '';
      if (code === 'UserNotConfirmedException') {
        await this.router.navigate(['/confirm-email'], { queryParams: { email: this.email() } });
      } else {
        this.errorKey.set(getCognitoErrorKey(code));
      }
    } finally {
      this.loading.set(false);
    }
  }
}

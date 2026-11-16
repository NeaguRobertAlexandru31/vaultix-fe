import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import { AuthService } from '@core/services/auth';
import { ToastService } from '@core/services/toast';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { AppInput } from '@shared/components/input/input';

const PHONE_E164 = /^\+[1-9]\d{6,14}$/;

@Component({
  selector: 'app-profile',
  imports: [TranslocoDirective, Button, Icon, AppInput],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);

  readonly Icon = Icon;
  readonly profile = this.authService.profile;
  readonly saving = this.authService.savingProfile;
  readonly signingOut = signal(false);

  readonly phone = signal('');
  readonly phoneTouched = signal(false);
  readonly notifications = signal(false);

  readonly phoneError = computed(() => {
    if (!this.phoneTouched()) return '';
    const v = this.phone();
    if (!v) return '';
    return PHONE_E164.test(v) ? '' : 'error';
  });

  readonly phoneState = computed<'default' | 'error'>(() =>
    this.phoneError() ? 'error' : 'default',
  );

  readonly isDirty = computed(() => {
    const p = this.profile();
    if (!p) return false;
    return this.phone() !== (p.phoneNumber ?? '') ||
           this.notifications() !== p.notificationsEnabled;
  });

  async ngOnInit(): Promise<void> {
    await this.authService.loadProfile();
    const p = this.profile();
    if (p) {
      this.phone.set(p.phoneNumber ?? '');
      this.notifications.set(p.notificationsEnabled ?? false);
    }
  }

  onPhoneChange(value: string): void {
    this.phone.set(value);
    this.phoneTouched.set(true);
  }

  onPhoneBlur(): void {
    this.phoneTouched.set(true);
  }

  toggleNotifications(): void {
    this.notifications.update(v => !v);
  }

  async onSave(): Promise<void> {
    this.phoneTouched.set(true);
    if (this.phoneError()) return;

    try {
      await this.authService.updateProfile({
        phoneNumber: this.phone() || undefined,
        notificationsEnabled: this.notifications(),
      });
      this.toast.success(this.transloco.translate('settings.profile.saved'));
    } catch {
      this.toast.error(this.transloco.translate('settings.profile.save_error'));
    }
  }

  async onSignOut(): Promise<void> {
    this.signingOut.set(true);
    await this.authService.signOut();
    await this.router.navigate(['/login']);
  }
}

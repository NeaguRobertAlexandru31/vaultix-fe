import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import { AuthService } from '@core/services/auth';
import { ToastService } from '@core/services/toast';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { AppInput } from '@shared/components/input/input';
import { Modal } from '@shared/components/modal/modal';
import { DropdownMenu } from '@shared/components/dropdown-menu/dropdown-menu';
import type { DropdownMenuItem } from '@shared/components/dropdown-menu/dropdown-menu';

const PHONE_E164 = /^\+[1-9]\d{6,14}$/;
const QR_API = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=';

@Component({
  selector: 'app-profile',
  imports: [TranslocoDirective, Button, Icon, AppInput, Modal, DropdownMenu],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile implements OnInit, OnDestroy {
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

  // QR modal
  readonly showQrModal = signal(false);
  readonly qrDeepLink = signal<string | null>(null);
  readonly qrLoading = signal(false);
  readonly qrUrl = computed(() => {
    const link = this.qrDeepLink();
    return link ? `${QR_API}${encodeURIComponent(link)}` : null;
  });

  private pollInterval: ReturnType<typeof setInterval> | null = null;

  readonly phoneError = computed(() => {
    if (!this.phoneTouched()) return '';
    const v = this.phone();
    if (!v) return '';
    return PHONE_E164.test(v) ? '' : 'error';
  });

  readonly phoneState = computed<'default' | 'error'>(() =>
    this.phoneError() ? 'error' : 'default',
  );

  readonly telegramMenuItems = computed<DropdownMenuItem[]>(() => [
    {
      label: this.transloco.translate('settings.profile.telegram_unlink'),
      icon: Icon.Trash2,
      variant: 'danger',
      action: () => this.onUnlinkTelegram(),
    },
  ]);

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

  ngOnDestroy(): void {
    this.stopPolling();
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

  async openQrModal(): Promise<void> {
    this.qrLoading.set(true);
    this.showQrModal.set(true);
    try {
      const { deepLink } = await this.authService.generateTelegramLinkToken();
      this.qrDeepLink.set(deepLink);
      this.startPolling();
    } catch {
      this.toast.error(this.transloco.translate('settings.profile.telegram_qr_error'));
      this.showQrModal.set(false);
    } finally {
      this.qrLoading.set(false);
    }
  }

  closeQrModal(): void {
    this.stopPolling();
    this.qrDeepLink.set(null);
    this.showQrModal.set(false);
  }

  async onUnlinkTelegram(): Promise<void> {
    try {
      await this.authService.unlinkTelegram();
      this.toast.success(this.transloco.translate('settings.profile.telegram_not_linked'));
    } catch {
      this.toast.error(this.transloco.translate('settings.profile.telegram_unlink_error'));
    }
  }

  private startPolling(): void {
    this.pollInterval = setInterval(async () => {
      await this.authService.loadProfile();
      if (this.profile()?.telegramLinked) {
        this.stopPolling();
        this.closeQrModal();
        this.toast.success(this.transloco.translate('settings.profile.telegram_linked'));
      }
    }, 3000);
  }

  private stopPolling(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  async onSignOut(): Promise<void> {
    this.signingOut.set(true);
    await this.authService.signOut();
    await this.router.navigate(['/login']);
  }
}

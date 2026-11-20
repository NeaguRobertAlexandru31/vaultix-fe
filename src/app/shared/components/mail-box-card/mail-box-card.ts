import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import type { MailBoxEntity } from '@core/api/vaultixAPI.schemas';
import { Icon } from '@shared/components/icon/icon';
import { DropdownMenu } from '@shared/components/dropdown-menu/dropdown-menu';
import type { DropdownMenuItem } from '@shared/components/dropdown-menu/dropdown-menu';

@Component({
  selector: 'app-mail-box-card',
  imports: [TranslocoDirective, Icon, DropdownMenu],
  templateUrl: './mail-box-card.html',
  styleUrl: './mail-box-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MailBoxCard {
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  readonly mailBox = input.required<MailBoxEntity>();
  readonly syncing = input<boolean>(false);
  readonly removing = input<boolean>(false);

  readonly syncRequested = output<void>();
  readonly removeRequested = output<void>();

  readonly Icon = Icon;

  readonly menuItems = computed<DropdownMenuItem[]>(() => [
    {
      label: this.transloco.translate('settings.mail_boxes.sync'),
      icon: Icon.RefreshCw,
      action: () => this.syncRequested.emit(),
    },
    {
      label: this.transloco.translate('settings.mail_boxes.remove'),
      icon: Icon.Trash2,
      variant: 'danger',
      action: () => this.removeRequested.emit(),
    },
  ]);

  navigateToDetail(): void {
    void this.router.navigate(['/settings/mail-boxes', this.mailBox().id]);
  }

  formatDate(date: unknown): string {
    if (!date) return '—';
    return new Date(date as string).toLocaleString('it-IT', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}

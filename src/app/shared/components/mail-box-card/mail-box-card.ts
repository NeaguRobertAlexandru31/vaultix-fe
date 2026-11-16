import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import type { CreateMailBoxFilterDto, MailBoxEntity } from '@core/api/vaultixAPI.schemas';
import { Icon } from '@shared/components/icon/icon';
import { Button } from '@shared/components/button/button';
import { AppInput } from '@shared/components/input/input';
import { InfoTooltip } from '@shared/components/info-tooltip/info-tooltip';

@Component({
  selector: 'app-mail-box-card',
  imports: [TranslocoDirective, Button, AppInput, Icon, InfoTooltip],
  templateUrl: './mail-box-card.html',
  styleUrl: './mail-box-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MailBoxCard {
  readonly mailBox = input.required<MailBoxEntity>();
  readonly syncing = input<boolean>(false);
  readonly removing = input<boolean>(false);
  readonly savingFilter = input<boolean>(false);
  readonly lastSyncEmails = input<number | null>(null);

  readonly syncRequested = output<void>();
  readonly removeRequested = output<void>();
  readonly filterAdded = output<CreateMailBoxFilterDto>();
  readonly filterRemoved = output<string>();

  readonly Icon = Icon;

  readonly expanded = signal(false);
  readonly expandedFilters = signal(false);
  readonly showFilterForm = signal(false);

  readonly filterForm = signal<CreateMailBoxFilterDto>({
    label: '',
    senderAddress: '',
    attachmentPattern: '',
  });

  toggle(): void {
    this.expanded.update(v => !v);
    if (!this.expanded()) {
      this.expandedFilters.set(false);
      this.showFilterForm.set(false);
    }
  }

  toggleFilters(): void {
    this.expandedFilters.update(v => !v);
    if (!this.expandedFilters()) this.showFilterForm.set(false);
  }

  openFilterForm(): void {
    this.filterForm.set({ label: '', senderAddress: '', attachmentPattern: '' });
    this.showFilterForm.set(true);
  }

  closeFilterForm(): void {
    this.showFilterForm.set(false);
  }

  onFilterFieldChange(field: keyof CreateMailBoxFilterDto, value: string): void {
    this.filterForm.update(f => ({ ...f, [field]: value }));
  }

  onAddFilter(): void {
    const dto = this.filterForm();
    const payload: CreateMailBoxFilterDto = {
      label: dto.label,
      senderAddress: dto.senderAddress,
      ...(dto.attachmentPattern ? { attachmentPattern: dto.attachmentPattern } : {}),
    };
    this.filterAdded.emit(payload);
    this.showFilterForm.set(false);
  }

  formatDate(date: unknown): string {
    if (!date) return '—';
    return new Date(date as string).toLocaleString('it-IT', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}

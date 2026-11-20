import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import { MailBoxService } from '@core/services/mail-box';
import { ToastService } from '@core/services/toast';
import { Icon } from '@shared/components/icon/icon';
import { Button } from '@shared/components/button/button';
import { AppInput } from '@shared/components/input/input';
import { InfoTooltip } from '@shared/components/info-tooltip/info-tooltip';
import type { CreateMailBoxFilterDto, MailBoxEntity } from '@core/api/vaultixAPI.schemas';

@Component({
  selector: 'app-mail-box-detail',
  imports: [TranslocoDirective, Button, Icon, AppInput, InfoTooltip],
  templateUrl: './mail-box-detail.html',
  styleUrl: './mail-box-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MailBoxDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly mailBoxService = inject(MailBoxService);
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);

  readonly Icon = Icon;

  readonly mailBox = signal<MailBoxEntity | null>(null);
  readonly syncing = signal(false);
  readonly removing = signal(false);

  readonly showFilterForm = signal(false);
  readonly savingFilter = signal(false);
  readonly removingFilterId = signal<string | null>(null);

  readonly filterForm = signal<CreateMailBoxFilterDto>({
    label: '',
    senderAddress: '',
    attachmentPattern: '',
  });

  readonly lastSyncEmails = computed(() => {
    const mb = this.mailBox();
    if (!mb) return null;
    return this.mailBoxService.syncResults()[mb.id] ?? null;
  });

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { await this.router.navigate(['/settings']); return; }

    if (this.mailBoxService.mailBoxes().length === 0) {
      await this.mailBoxService.loadMailBoxes();
    }

    const found = this.mailBoxService.mailBoxes().find(m => m.id === id) ?? null;
    if (!found) { await this.router.navigate(['/settings']); return; }
    this.mailBox.set(found);
  }

  goBack(): void {
    void this.router.navigate(['/settings'], { queryParams: { tab: 'configuration' } });
  }

  async onSync(): Promise<void> {
    const mb = this.mailBox();
    if (!mb) return;
    this.syncing.set(true);
    try {
      const result = await this.mailBoxService.syncMailBox(mb.id);
      this.refreshMailBox(mb.id);
      this.toast.success(this.transloco.translate('settings.mail_boxes.toast.synced', { count: result.emailsNew }));
    } catch {
      this.toast.error(this.transloco.translate('settings.mail_boxes.toast.sync_error'));
    } finally {
      this.syncing.set(false);
    }
  }

  async onRemove(): Promise<void> {
    const mb = this.mailBox();
    if (!mb) return;
    this.removing.set(true);
    try {
      await this.mailBoxService.removeMailBox(mb.id);
      this.toast.success(this.transloco.translate('settings.mail_boxes.toast.removed'));
      await this.router.navigate(['/settings'], { queryParams: { tab: 'configuration' } });
    } catch {
      this.toast.error(this.transloco.translate('settings.mail_boxes.toast.remove_error'));
      this.removing.set(false);
    }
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

  async onAddFilter(): Promise<void> {
    const mb = this.mailBox();
    if (!mb) return;
    const dto = this.filterForm();
    const payload: CreateMailBoxFilterDto = {
      label: dto.label,
      senderAddress: dto.senderAddress,
      ...(dto.attachmentPattern ? { attachmentPattern: dto.attachmentPattern } : {}),
    };
    this.savingFilter.set(true);
    try {
      await this.mailBoxService.addFilter(mb.id, payload);
      this.refreshMailBox(mb.id);
      this.toast.success(this.transloco.translate('settings.mail_boxes.toast.filter_added', { label: payload.label }));
      this.showFilterForm.set(false);
    } catch {
      this.toast.error(this.transloco.translate('settings.mail_boxes.toast.filter_add_error'));
    } finally {
      this.savingFilter.set(false);
    }
  }

  async onRemoveFilter(filterId: string): Promise<void> {
    const mb = this.mailBox();
    if (!mb) return;
    this.removingFilterId.set(filterId);
    try {
      await this.mailBoxService.removeFilter(mb.id, filterId);
      this.refreshMailBox(mb.id);
      this.toast.success(this.transloco.translate('settings.mail_boxes.toast.filter_removed'));
    } catch {
      this.toast.error(this.transloco.translate('settings.mail_boxes.toast.filter_remove_error'));
    } finally {
      this.removingFilterId.set(null);
    }
  }

  private refreshMailBox(id: string): void {
    const updated = this.mailBoxService.mailBoxes().find(m => m.id === id) ?? null;
    if (updated) this.mailBox.set(updated);
  }

  formatDate(date: unknown): string {
    if (!date) return '—';
    return new Date(date as string).toLocaleString('it-IT', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}

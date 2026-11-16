import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import { MailBoxService } from '@core/services/mail-box';
import { ToastService } from '@core/services/toast';
import { Icon } from '@shared/components/icon/icon';
import { Button } from '@shared/components/button/button';
import { AppInput } from '@shared/components/input/input';
import { InfoTooltip } from '@shared/components/info-tooltip/info-tooltip';
import { Modal } from '@shared/components/modal/modal';
import type { CreateMailBoxDto, CreateMailBoxFilterDto } from '@core/api/vaultixAPI.schemas';

interface MailBoxFormErrors {
  email?: string;
  imapHost?: string;
  imapPort?: string;
  password?: string;
}

@Component({
  selector: 'app-configuration',
  imports: [TranslocoDirective, Button, AppInput, Icon, InfoTooltip, Modal],
  templateUrl: './configuration.html',
  styleUrl: './configuration.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Configuration implements OnInit {
  private readonly mailBoxService = inject(MailBoxService);
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);

  readonly mailBoxes = this.mailBoxService.mailBoxes;
  readonly loading = this.mailBoxService.loading;
  readonly Icon = Icon;

  readonly showModal = signal(false);
  readonly saving = signal(false);
  readonly removingId = signal<string | null>(null);
  readonly lastSyncResult = signal<{ id: string; newEmails: number } | null>(null);
  readonly touched = signal<Partial<Record<keyof CreateMailBoxDto, boolean>>>({});

  readonly expandedFilters = signal<Record<string, boolean>>({});
  readonly showFilterForm = signal<Record<string, boolean>>({});

  readonly form = signal<CreateMailBoxDto>({
    email: '',
    imapHost: '',
    imapPort: 993,
    imapTls: true,
    password: '',
  });

  readonly filterForm = signal<CreateMailBoxFilterDto>({
    label: '',
    senderAddress: '',
    attachmentPattern: '',
  });

  readonly formErrors = computed<MailBoxFormErrors>(() => {
    const f = this.form();
    const errors: MailBoxFormErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!f.email) errors.email = 'L\'email è obbligatoria';
    else if (!emailRegex.test(f.email)) errors.email = 'Inserisci un\'email valida';

    if (!f.imapHost) errors.imapHost = 'L\'host IMAP è obbligatorio';

    const port = Number(f.imapPort);
    if (!f.imapPort) errors.imapPort = 'La porta è obbligatoria';
    else if (isNaN(port) || port < 1 || port > 65535) errors.imapPort = 'Porta non valida (1–65535)';

    if (!f.password) errors.password = 'La password è obbligatoria';

    return errors;
  });

  readonly isFormValid = computed(() => Object.keys(this.formErrors()).length === 0);

  async ngOnInit(): Promise<void> {
    await this.mailBoxService.loadMailBoxes();
  }

  openModal(): void {
    this.form.set({ email: '', imapHost: '', imapPort: 993, imapTls: true, password: '' });
    this.touched.set({});
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  onFieldChange(field: keyof CreateMailBoxDto, value: string): void {
    this.touched.update(t => ({ ...t, [field]: true }));
    this.form.update(f => ({ ...f, [field]: field === 'imapPort' ? Number(value) : value }));
  }

  fieldState(field: keyof CreateMailBoxDto): 'default' | 'error' {
    if (!this.touched()[field]) return 'default';
    return this.formErrors()[field as keyof MailBoxFormErrors] ? 'error' : 'default';
  }

  fieldError(field: keyof MailBoxFormErrors): string {
    if (!this.touched()[field as keyof CreateMailBoxDto]) return '';
    return this.formErrors()[field] ?? '';
  }

  async onAddMailBox(): Promise<void> {
    this.touched.set({ email: true, imapHost: true, imapPort: true, password: true });
    if (!this.isFormValid()) return;
    this.saving.set(true);
    try {
      await this.mailBoxService.addMailBox(this.form());
      this.closeModal();
      this.toast.success(this.transloco.translate('settings.mail_boxes.toast.added', { email: this.form().email }));
    } catch {
      this.toast.error(this.transloco.translate('settings.mail_boxes.toast.add_error'));
    } finally {
      this.saving.set(false);
    }
  }

  async onRemove(id: string): Promise<void> {
    this.removingId.set(id);
    try {
      await this.mailBoxService.removeMailBox(id);
      this.toast.success(this.transloco.translate('settings.mail_boxes.toast.removed'));
    } catch {
      this.toast.error(this.transloco.translate('settings.mail_boxes.toast.remove_error'));
    } finally {
      this.removingId.set(null);
    }
  }

  async onSync(id: string): Promise<void> {
    try {
      const result = await this.mailBoxService.syncMailBox(id);
      this.lastSyncResult.set({ id, newEmails: result.emailsNew });
      this.toast.success(this.transloco.translate('settings.mail_boxes.toast.synced', { count: result.emailsNew }));
    } catch {
      this.toast.error(this.transloco.translate('settings.mail_boxes.toast.sync_error'));
    }
  }

  isSyncing(id: string): boolean {
    return this.mailBoxService.isSyncing(id);
  }

  toggleFilters(mailBoxId: string): void {
    this.expandedFilters.update(s => ({ ...s, [mailBoxId]: !s[mailBoxId] }));
  }

  isFiltersExpanded(mailBoxId: string): boolean {
    return this.expandedFilters()[mailBoxId] ?? false;
  }

  openFilterForm(mailBoxId: string): void {
    this.filterForm.set({ label: '', senderAddress: '', attachmentPattern: '' });
    this.showFilterForm.update(s => ({ ...s, [mailBoxId]: true }));
  }

  closeFilterForm(mailBoxId: string): void {
    this.showFilterForm.update(s => ({ ...s, [mailBoxId]: false }));
  }

  isFilterFormVisible(mailBoxId: string): boolean {
    return this.showFilterForm()[mailBoxId] ?? false;
  }

  onFilterFieldChange(field: keyof CreateMailBoxFilterDto, value: string): void {
    this.filterForm.update(f => ({ ...f, [field]: value }));
  }

  async onAddFilter(mailBoxId: string): Promise<void> {
    const dto = this.filterForm();
    const payload: CreateMailBoxFilterDto = {
      label: dto.label,
      senderAddress: dto.senderAddress,
      ...(dto.attachmentPattern ? { attachmentPattern: dto.attachmentPattern } : {}),
    };
    try {
      await this.mailBoxService.addFilter(mailBoxId, payload);
      this.closeFilterForm(mailBoxId);
      this.toast.success(this.transloco.translate('settings.mail_boxes.toast.filter_added', { label: dto.label }));
    } catch {
      this.toast.error(this.transloco.translate('settings.mail_boxes.toast.filter_add_error'));
    }
  }

  async onRemoveFilter(mailBoxId: string, filterId: string): Promise<void> {
    try {
      await this.mailBoxService.removeFilter(mailBoxId, filterId);
      this.toast.success(this.transloco.translate('settings.mail_boxes.toast.filter_removed'));
    } catch {
      this.toast.error(this.transloco.translate('settings.mail_boxes.toast.filter_remove_error'));
    }
  }

  isSavingFilter(mailBoxId: string): boolean {
    return this.mailBoxService.isSavingFilter(mailBoxId);
  }

  isRemovingFilter(filterId: string): boolean {
    return this.mailBoxService.isRemovingFilter(filterId);
  }

  formatDate(date: unknown): string {
    if (!date) return '—';
    return new Date(date as string).toLocaleString('it-IT', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}

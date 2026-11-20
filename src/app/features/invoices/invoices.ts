import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { InvoicesService } from '@core/services/invoices';
import { Icon } from '@shared/components/icon/icon';
import type { InvoiceEntity } from '@core/api/vaultixAPI.schemas';

@Component({
  selector: 'app-invoices',
  imports: [TranslocoDirective, Icon],
  templateUrl: './invoices.html',
  styleUrl: './invoices.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Invoices implements OnInit {
  private readonly invoicesService = inject(InvoicesService);
  private readonly router = inject(Router);

  readonly invoices = this.invoicesService.invoices;
  readonly loading = this.invoicesService.loading;
  readonly Icon = Icon;

  async ngOnInit(): Promise<void> {
    await this.invoicesService.loadInvoices();
  }

  onOpen(invoice: InvoiceEntity): void {
    void this.router.navigate(['/invoices', invoice.id]);
  }

  formatDate(date: unknown): string {
    if (!date) return '—';
    return new Date(date as string).toLocaleString('it-IT', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}

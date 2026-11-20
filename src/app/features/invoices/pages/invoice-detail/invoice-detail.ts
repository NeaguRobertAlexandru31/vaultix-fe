import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TranslocoDirective } from '@jsverse/transloco';

import { InvoicesService } from '@core/services/invoices';
import { ToastService } from '@core/services/toast';
import { Icon } from '@shared/components/icon/icon';
import { Button } from '@shared/components/button/button';
import type { InvoiceEntity } from '@core/api/vaultixAPI.schemas';

@Component({
  selector: 'app-invoice-detail',
  imports: [TranslocoDirective, Icon, Button],
  templateUrl: './invoice-detail.html',
  styleUrl: './invoice-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly invoicesService = inject(InvoicesService);
  private readonly toast = inject(ToastService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly Icon = Icon;

  readonly invoice = signal<InvoiceEntity | null>(null);
  readonly pdfUrl = signal<string | null>(null);
  readonly safePdfUrl = computed<SafeResourceUrl | null>(() => {
    const url = this.pdfUrl();
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });
  readonly loadingPdf = signal(false);
  readonly downloading = signal(false);

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { await this.router.navigate(['/invoices']); return; }

    if (this.invoicesService.invoices().length === 0) {
      await this.invoicesService.loadInvoices();
    }

    const found = this.invoicesService.invoices().find(i => i.id === id) ?? null;
    if (!found) { await this.router.navigate(['/invoices']); return; }
    this.invoice.set(found);

    await this.loadPdf(id);
  }

  private async loadPdf(id: string): Promise<void> {
    this.loadingPdf.set(true);
    try {
      const url = await this.invoicesService.getUrl(id);
      this.pdfUrl.set(url);
    } catch {
      this.toast.error('Errore nel caricamento dell\'anteprima. Riprova.');
    } finally {
      this.loadingPdf.set(false);
    }
  }

  async onDownload(): Promise<void> {
    const inv = this.invoice();
    if (!inv) return;
    this.downloading.set(true);
    try {
      const url = await this.invoicesService.getUrl(inv.id);
      const a = document.createElement('a');
      a.href = url;
      a.download = inv.filename;
      a.click();
    } catch {
      this.toast.error('Errore nel download. Riprova.');
    } finally {
      this.downloading.set(false);
    }
  }

  goBack(): void {
    void this.router.navigate(['/invoices']);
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

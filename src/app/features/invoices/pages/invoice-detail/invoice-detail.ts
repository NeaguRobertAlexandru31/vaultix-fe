import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { InvoicesService } from '@core/services/invoices';
import { ToastService } from '@core/services/toast';
import { Icon } from '@shared/components/icon/icon';
import { Button } from '@shared/components/button/button';
import { PdfViewer } from '@shared/components/pdf-viewer/pdf-viewer';
import type { InvoiceEntity, OcrFieldEntity, OcrResultEntity } from '@core/api/vaultixAPI.schemas';

@Component({
  selector: 'app-invoice-detail',
  imports: [TranslocoDirective, Icon, Button, PdfViewer],
  templateUrl: './invoice-detail.html',
  styleUrl: './invoice-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceDetail implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly invoicesService = inject(InvoicesService);
  private readonly toast = inject(ToastService);

  readonly Icon = Icon;

  readonly invoice = signal<InvoiceEntity | null>(null);
  readonly pdfUrl = signal<string | null>(null);
  readonly loadingPdf = signal(false);
  readonly downloading = signal(false);

  readonly ocr = signal<OcrResultEntity | null>(null);
  readonly scanning = signal(false);

  readonly ocrFields = computed<OcrFieldEntity[]>(() => this.ocr()?.fields ?? []);
  readonly scanStatus = computed(() => this.ocr()?.scanStatus ?? 'PENDING');
  readonly isScanning = computed(() => this.scanStatus() === 'SCANNING');
  readonly isDone = computed(() => this.scanStatus() === 'DONE');
  readonly isError = computed(() => this.scanStatus() === 'ERROR');

  private pollInterval: ReturnType<typeof setInterval> | null = null;

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { await this.router.navigate(['/invoices']); return; }

    if (this.invoicesService.invoices().length === 0) {
      await this.invoicesService.loadInvoices();
    }

    const found = this.invoicesService.invoices().find(i => i.id === id) ?? null;
    if (!found) { await this.router.navigate(['/invoices']); return; }
    this.invoice.set(found);

    await Promise.all([this.loadPdf(id), this.loadOcr(id)]);
  }

  ngOnDestroy(): void {
    this.stopPolling();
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

  private async loadOcr(id: string): Promise<void> {
    try {
      const result = await this.invoicesService.getOcr(id);
      this.ocr.set(result);
      if (result.scanStatus === 'SCANNING') {
        this.startPolling(id);
      } else if (result.scanStatus === 'PENDING') {
        await this.triggerScan(id);
      }
    } catch {
      await this.triggerScan(id);
    }
  }

  private async triggerScan(id: string): Promise<void> {
    try {
      await this.invoicesService.startScan(id);
      this.ocr.set({ scanStatus: 'SCANNING' });
      this.startPolling(id);
    } catch {
      // scan non disponibile, mostra bottone manuale
    }
  }

  async onStartScan(): Promise<void> {
    const inv = this.invoice();
    if (!inv) return;
    this.scanning.set(true);
    try {
      await this.invoicesService.startScan(inv.id);
      this.ocr.set({ scanStatus: 'SCANNING' });
      this.startPolling(inv.id);
    } catch {
      this.toast.error('Errore nell\'avvio della scansione. Riprova.');
    } finally {
      this.scanning.set(false);
    }
  }

  private startPolling(id: string): void {
    this.stopPolling();
    this.pollInterval = setInterval(async () => {
      try {
        const result = await this.invoicesService.getOcr(id);
        this.ocr.set(result);
        if (result.scanStatus === 'DONE' || result.scanStatus === 'ERROR') {
          this.stopPolling();
        }
      } catch {
        this.stopPolling();
      }
    }, 3000);
  }

  private stopPolling(): void {
    if (this.pollInterval !== null) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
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

  confidenceClass(confidence: number): string {
    if (confidence >= 90) return 'text-success';
    if (confidence >= 70) return 'text-amber-500';
    return 'text-danger';
  }

  confidenceDots(confidence: number): number[] {
    const filled = confidence >= 90 ? 3 : confidence >= 70 ? 2 : 1;
    return [1, 2, 3].map(i => (i <= filled ? 1 : 0));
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

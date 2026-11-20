import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { InvoicesService as InvoicesApiService } from '@core/api/invoices/invoices.service';
import type { InvoiceEntity } from '@core/api/vaultixAPI.schemas';

@Injectable({
  providedIn: 'root',
})
export class InvoicesService {
  private readonly invoicesApi = inject(InvoicesApiService);

  readonly invoices = signal<InvoiceEntity[]>([]);
  readonly loading = signal(false);
  readonly loadingUrl = signal<Record<string, boolean>>({});

  async loadInvoices(): Promise<void> {
    this.loading.set(true);
    try {
      const list = await firstValueFrom(this.invoicesApi.invoicesControllerFindAll());
      this.invoices.set(list);
    } finally {
      this.loading.set(false);
    }
  }

  async getUrl(id: string): Promise<string> {
    this.loadingUrl.update(s => ({ ...s, [id]: true }));
    try {
      const result = await firstValueFrom(this.invoicesApi.invoicesControllerGetUrl(id));
      return result.url;
    } finally {
      this.loadingUrl.update(s => ({ ...s, [id]: false }));
    }
  }

  isLoadingUrl(id: string): boolean {
    return this.loadingUrl()[id] ?? false;
  }
}

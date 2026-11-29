import { Injectable, inject, signal, computed } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { MailBoxesService } from '@core/api/mail-boxes/mail-boxes.service';
import { SyncService } from '@core/api/sync/sync.service';
import type {
  CreateMailBoxDto,
  CreateMailBoxFilterDto,
  MailBoxEntity,
  MailBoxFilterEntity,
  SyncStatusEntity,
} from '@core/api/vaultixAPI.schemas';

@Injectable({
  providedIn: 'root',
})
export class MailBoxService {
  private readonly mailBoxesApi = inject(MailBoxesService);
  private readonly syncApi = inject(SyncService);

  readonly mailBoxes = signal<MailBoxEntity[]>([]);
  readonly loading = signal(false);
  // Record<mailBoxId, boolean>: traccia lo stato di sync per ogni casella individualmente
  readonly syncing = signal<Record<string, boolean>>({});
  // Record<mailBoxId, boolean>: traccia il salvataggio filtro per casella
  readonly savingFilter = signal<Record<string, boolean>>({});
  // Record<filterId, boolean>: traccia l'eliminazione per singolo filtro
  readonly removingFilter = signal<Record<string, boolean>>({});
  readonly syncResults = signal<Record<string, number>>({});

  readonly hasMailBoxes = computed(() => this.mailBoxes().length > 0);

  async loadMailBoxes(): Promise<void> {
    this.loading.set(true);
    try {
      const list = await firstValueFrom(this.mailBoxesApi.mailBoxControllerFindAll());
      this.mailBoxes.set(list);
    } finally {
      this.loading.set(false);
    }
  }

  async addMailBox(dto: CreateMailBoxDto): Promise<void> {
    const created = await firstValueFrom(this.mailBoxesApi.mailBoxControllerCreate(dto));
    this.mailBoxes.update(list => [...list, created]);
  }

  async removeMailBox(id: string): Promise<void> {
    await firstValueFrom(this.mailBoxesApi.mailBoxControllerRemove(id));
    this.mailBoxes.update(list => list.filter(mb => mb.id !== id));
  }

  async syncMailBox(id: string): Promise<SyncStatusEntity> {
    this.syncing.update(s => ({ ...s, [id]: true }));
    try {
      const result = await firstValueFrom(this.syncApi.syncControllerSync(id));
      this.syncResults.update(s => ({ ...s, [id]: result.emailsNew ?? 0 }));
      // Ricarica la lista dopo la sync per aggiornare status e lastSyncAt nel UI
      await this.loadMailBoxes();
      return result;
    } finally {
      this.syncing.update(s => ({ ...s, [id]: false }));
    }
  }

  async addFilter(mailBoxId: string, dto: CreateMailBoxFilterDto): Promise<void> {
    this.savingFilter.update(s => ({ ...s, [mailBoxId]: true }));
    try {
      const filter = await firstValueFrom(
        this.mailBoxesApi.mailBoxControllerAddFilter(mailBoxId, dto),
      );
      // Aggiornamento ottimistico locale: aggiunge il filtro alla casella senza rifare GET /mail-boxes
      this.mailBoxes.update(list =>
        list.map(mb =>
          mb.id === mailBoxId ? { ...mb, filters: [...mb.filters, filter] } : mb,
        ),
      );
    } finally {
      this.savingFilter.update(s => ({ ...s, [mailBoxId]: false }));
    }
  }

  async removeFilter(mailBoxId: string, filterId: string): Promise<void> {
    this.removingFilter.update(s => ({ ...s, [filterId]: true }));
    try {
      await firstValueFrom(
        this.mailBoxesApi.mailBoxControllerRemoveFilter(mailBoxId, filterId),
      );
      // Aggiornamento ottimistico locale: rimuove il filtro dalla casella senza rifare GET /mail-boxes
      this.mailBoxes.update(list =>
        list.map(mb =>
          mb.id === mailBoxId
            ? { ...mb, filters: mb.filters.filter((f: MailBoxFilterEntity) => f.id !== filterId) }
            : mb,
        ),
      );
    } finally {
      this.removingFilter.update(s => ({ ...s, [filterId]: false }));
    }
  }

  isSyncing(id: string): boolean {
    return this.syncing()[id] ?? false;
  }

  isSavingFilter(mailBoxId: string): boolean {
    return this.savingFilter()[mailBoxId] ?? false;
  }

  isRemovingFilter(filterId: string): boolean {
    return this.removingFilter()[filterId] ?? false;
  }
}

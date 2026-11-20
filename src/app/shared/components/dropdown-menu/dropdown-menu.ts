import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Type,
  inject,
  input,
  signal,
} from '@angular/core';
import type { LucideIconBase } from '@lucide/angular';

import { Icon } from '@shared/components/icon/icon';

export interface DropdownMenuItem {
  label: string;
  icon?: Type<LucideIconBase>;
  variant?: 'default' | 'danger';
  action: () => void;
}

@Component({
  selector: 'app-dropdown-menu',
  imports: [Icon],
  templateUrl: './dropdown-menu.html',
  styleUrl: './dropdown-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'shrink-0' },
})
export class DropdownMenu {
  private readonly elRef = inject(ElementRef);

  readonly items = input.required<DropdownMenuItem[]>();
  readonly Icon = Icon;
  readonly open = signal(false);

  toggle(): void {
    this.open.update(v => !v);
  }

  select(item: DropdownMenuItem): void {
    this.open.set(false);
    item.action();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(event.target)) {
      this.open.set(false);
    }
  }
}

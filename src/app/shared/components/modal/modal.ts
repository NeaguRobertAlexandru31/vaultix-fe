import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Icon } from '@shared/components/icon/icon';
import { Button } from '@shared/components/button/button';

@Component({
  selector: 'app-modal',
  imports: [Icon, Button],
  templateUrl: './modal.html',
  styleUrl: './modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Modal {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly confirmLabel = input<string>('Conferma');
  readonly cancelLabel = input<string>('Annulla');
  readonly confirmLoading = input<boolean>(false);
  readonly confirmDisabled = input<boolean>(false);
  readonly confirmVariant = input<'primary' | 'danger'>('primary');

  readonly closed = output<void>();
  readonly confirmed = output<void>();

  readonly Icon = Icon;

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement) === event.currentTarget) {
      this.closed.emit();
    }
  }
}

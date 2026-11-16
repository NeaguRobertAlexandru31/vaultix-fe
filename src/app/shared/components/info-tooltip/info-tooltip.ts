import { ChangeDetectionStrategy, Component, ElementRef, NgZone, ViewChild, input, signal } from '@angular/core';

import { Icon } from '@shared/components/icon/icon';

@Component({
  selector: 'app-info-tooltip',
  imports: [Icon],
  templateUrl: './info-tooltip.html',
  styleUrl: './info-tooltip.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InfoTooltip {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly imageUrl = input<string | null>(null);
  readonly imageAlt = input<string>('');

  readonly visible = signal(false);
  readonly tooltipStyle = signal<Record<string, string>>({});
  readonly Icon = Icon;

  @ViewChild('trigger') triggerRef!: ElementRef<HTMLElement>;

  constructor(private readonly zone: NgZone) {}

  onMouseEnter(): void {
    const rect = this.triggerRef.nativeElement.getBoundingClientRect();
    this.tooltipStyle.set({
      position: 'fixed',
      top: `${rect.top - 8}px`,
      left: `${rect.left + rect.width / 2}px`,
      transform: 'translate(-50%, -100%)',
      zIndex: '9999',
    });
    this.visible.set(true);
  }

  onMouseLeave(): void {
    this.visible.set(false);
  }
}

import { ChangeDetectionStrategy, Component, ElementRef, NgZone, ViewChild, input, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip',
  imports: [],
  templateUrl: './tooltip.html',
  styleUrl: './tooltip.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tooltip {
  readonly text = input.required<string>();

  readonly visible = signal(false);
  readonly tooltipStyle = signal<Record<string, string>>({});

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

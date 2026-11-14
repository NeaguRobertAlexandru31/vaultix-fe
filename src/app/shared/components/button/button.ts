import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-button',
  imports: [],
  templateUrl: './button.html',
  styleUrl: './button.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly fullWidth = input<boolean>(false);
  readonly size = input<ButtonSize>('md');

  readonly clicked = output<void>();

  readonly classes = computed(() => {
    const base = 'inline-flex items-center justify-center font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed';

    const sizes: Record<ButtonSize, string> = {
      sm: 'h-8 px-3 text-xs',
      md: 'h-11 px-4 text-sm',
      lg: 'h-12 px-5 text-base',
    };

    const variants: Record<ButtonVariant, string> = {
      primary:   'bg-brand text-white hover:bg-brand-hover disabled:opacity-50 disabled:hover:bg-brand',
      secondary: 'bg-white border border-border text-primary hover:bg-surface disabled:opacity-50',
      ghost:     'bg-transparent text-primary hover:bg-surface disabled:opacity-50',
      link:      'bg-transparent text-primary hover:underline disabled:opacity-40 px-0 h-auto',
      danger:    'bg-danger text-white hover:opacity-90 disabled:opacity-50',
    };

    const width = this.fullWidth() ? 'w-full' : '';

    return [base, sizes[this.size()], variants[this.variant()], width].filter(Boolean).join(' ');
  });

  onClick(): void {
    if (!this.disabled() && !this.loading()) {
      this.clicked.emit();
    }
  }
}

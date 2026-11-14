import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Icon } from '@shared/components/icon/icon';

export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel';
export type InputState = 'default' | 'valid' | 'error';

@Component({
  selector: 'app-input',
  imports: [FormsModule, Icon],
  templateUrl: './input.html',
  styleUrl: './input.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppInput {
  readonly type = input<InputType>('text');
  readonly value = input<string>('');
  readonly placeholder = input<string>('');
  readonly label = input<string>('');
  readonly errorMessage = input<string>('');
  readonly state = input<InputState>('default');
  readonly disabled = input<boolean>(false);

  readonly valueChange = output<string>();
  readonly blurred = output<void>();

  readonly showPassword = signal(false);
  readonly Icon = Icon;

  readonly isPassword = computed(() => this.type() === 'password');

  readonly effectiveType = computed(() => {
    if (this.isPassword()) return this.showPassword() ? 'text' : 'password';
    return this.type();
  });

  readonly inputClasses = computed(() => {
    const base = 'h-11 px-3 border rounded-lg bg-white text-primary text-sm outline-none transition-colors w-full';
    const paddingRight = this.isPassword() ? 'pr-12' : '';
    const states: Record<InputState, string> = {
      default: 'border-border-input focus:border-brand',
      valid:   'border-success focus:border-success',
      error:   'border-danger focus:border-danger',
    };
    return [base, paddingRight, states[this.state()]].filter(Boolean).join(' ');
  });

  onInput(event: Event): void {
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }

  onBlur(): void {
    this.blurred.emit();
  }

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }
}

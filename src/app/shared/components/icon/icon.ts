import { ChangeDetectionStrategy, Component, input, Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import type { LucideIconBase } from '@lucide/angular';
import * as Icons from '@core/utils/icons';

@Component({
  selector: 'app-icon',
  imports: [NgComponentOutlet],
  templateUrl: './icon.html',
  styleUrl: './icon.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Icon {
  static readonly Eye = Icons.Eye;
  static readonly EyeOff = Icons.EyeOff;
  static readonly Circle = Icons.Circle;
  static readonly CircleCheck = Icons.CircleCheck;

  readonly icon = input.required<Type<LucideIconBase>>();
  readonly size = input<number>(20);
  readonly strokeWidth = input<number>(1.5);
  readonly class = input<string>('');
}

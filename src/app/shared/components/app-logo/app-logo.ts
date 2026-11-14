import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-logo',
  imports: [],
  templateUrl: './app-logo.html',
  styleUrl: './app-logo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppLogo {
  protected readonly t = inject(TranslocoService);
}

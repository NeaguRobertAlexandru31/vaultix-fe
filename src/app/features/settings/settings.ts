import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { Profile } from './pages/profile/profile';
import { Configuration } from './pages/configuration/configuration';

type SettingsTab = 'profile' | 'configuration';

@Component({
  selector: 'app-settings',
  imports: [TranslocoDirective, Profile, Configuration],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  readonly activeTab = signal<SettingsTab>('profile');

  readonly tabs: { key: SettingsTab; labelKey: string }[] = [
    { key: 'profile', labelKey: 'settings.tabs.profile' },
    { key: 'configuration', labelKey: 'settings.tabs.configuration' },
  ];

  setTab(tab: SettingsTab): void {
    this.activeTab.set(tab);
  }
}

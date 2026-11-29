import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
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
export class Settings implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly activeTab = signal<SettingsTab>('profile');

  readonly tabs: { key: SettingsTab; labelKey: string }[] = [
    { key: 'profile', labelKey: 'settings.tabs.profile' },
    { key: 'configuration', labelKey: 'settings.tabs.configuration' },
  ];

  ngOnInit(): void {
    const tab = this.route.snapshot.queryParamMap.get('tab') as SettingsTab | null;
    if (tab === 'profile' || tab === 'configuration') {
      this.activeTab.set(tab);
    }
  }

  setTab(tab: SettingsTab): void {
    this.activeTab.set(tab);
  }
}

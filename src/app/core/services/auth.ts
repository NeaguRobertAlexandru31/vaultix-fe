import { Injectable, computed, inject, signal } from '@angular/core';
import {
  confirmResetPassword,
  confirmSignUp,
  fetchAuthSession,
  getCurrentUser,
  resendSignUpCode,
  resetPassword,
  signIn,
  signOut,
  signUp,
} from 'aws-amplify/auth';
import { firstValueFrom } from 'rxjs';

import { AuthService as AuthApiService } from '@core/api/auth/auth.service';
import type { TelegramLinkTokenEntity, UpdateProfileDto, UserEntity } from '@core/api/vaultixAPI.schemas';
import { AuthUser } from '@core/models/auth-user.model';
import { setRememberMe } from '@core/utils/amplify.config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authApi = inject(AuthApiService);

  readonly currentUser = signal<AuthUser | null>(null);
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly profile = signal<UserEntity | null>(null);
  readonly savingProfile = signal(false);

  async signUp(email: string, password: string): Promise<void> {
    await signUp({ username: email, password, options: { userAttributes: { email } } });
  }

  async confirmSignUp(email: string, code: string): Promise<void> {
    await confirmSignUp({ username: email, confirmationCode: code });
  }

  async resendCode(email: string): Promise<void> {
    await resendSignUpCode({ username: email });
  }

  async signIn(email: string, password: string, rememberMe = false): Promise<void> {
    setRememberMe(rememberMe);
    try {
      await signOut();
    } catch {
      // nessuna sessione attiva, procedi
    }
    await signIn({ username: email, password });
    await this.loadCurrentUser();
    await this.syncWithBackend();
  }

  async signOut(): Promise<void> {
    await signOut();
    this.currentUser.set(null);
  }

  async resetPassword(email: string): Promise<void> {
    await resetPassword({ username: email });
  }

  async confirmResetPassword(email: string, code: string, newPassword: string): Promise<void> {
    await confirmResetPassword({ username: email, confirmationCode: code, newPassword });
  }

  async getAccessToken(): Promise<string | null> {
    try {
      const session = await fetchAuthSession();
      return session.tokens?.accessToken?.toString() ?? null;
    } catch {
      return null;
    }
  }

  async refreshAccessToken(): Promise<string | null> {
    try {
      const session = await fetchAuthSession({ forceRefresh: true });
      return session.tokens?.accessToken?.toString() ?? null;
    } catch {
      return null;
    }
  }

  async getIdToken(): Promise<string | null> {
    try {
      const session = await fetchAuthSession();
      return session.tokens?.idToken?.toString() ?? null;
    } catch {
      return null;
    }
  }

  async refreshIdToken(): Promise<string | null> {
    try {
      const session = await fetchAuthSession({ forceRefresh: true });
      return session.tokens?.idToken?.toString() ?? null;
    } catch {
      return null;
    }
  }

  async loadCurrentUser(): Promise<void> {
    try {
      const user = await getCurrentUser();
      const session = await fetchAuthSession();
      const payload = session.tokens?.idToken?.payload;
      this.currentUser.set({
        username: user.username,
        email: (payload?.['email'] as string) ?? '',
        emailVerified: (payload?.['email_verified'] as boolean) ?? false,
        sub: user.userId,
      });
    } catch {
      this.currentUser.set(null);
    }
  }

  async generateTelegramLinkToken(): Promise<TelegramLinkTokenEntity> {
    return firstValueFrom(this.authApi.authControllerGenerateTelegramLinkToken());
  }

  async unlinkTelegram(): Promise<void> {
    const updated = await firstValueFrom(this.authApi.authControllerUnlinkTelegram());
    this.profile.set(updated);
  }

  async loadProfile(): Promise<void> {
    const user = await firstValueFrom(this.authApi.authControllerMe());
    if (user) this.profile.set(user);
  }

  async updateProfile(dto: UpdateProfileDto): Promise<void> {
    this.savingProfile.set(true);
    try {
      const updated = await firstValueFrom(this.authApi.authControllerUpdateProfile(dto));
      this.profile.set(updated);
    } finally {
      this.savingProfile.set(false);
    }
  }

  private async syncWithBackend(): Promise<void> {
    try {
      await firstValueFrom(this.authApi.authControllerSync());
    } catch {
      // non bloccante — il login ha già avuto successo con Cognito
    }
  }
}

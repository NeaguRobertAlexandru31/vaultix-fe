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

  // Login: Cognito gestisce l'autenticazione, poi il BE viene aggiornato con l'utente corrente.
  // Ordine: signOut preventivo → signIn Cognito → carica utente locale → sync DB backend.
  async signIn(email: string, password: string, rememberMe = false): Promise<void> {
    setRememberMe(rememberMe); // determina se usare localStorage (persistente) o sessionStorage
    try {
      await signOut();
    } catch {
      // nessuna sessione attiva, procedi
    }
    await signIn({ username: email, password });
    await this.loadCurrentUser();
    await this.syncWithBackend(); // crea il record User nel DB se è il primo login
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

  // Chiamato all'avvio dell'app (APP_INITIALIZER) e dopo ogni login.
  // Popola currentUser leggendo la sessione Cognito dal localStorage/sessionStorage.
  // Se la sessione non esiste o è scaduta, imposta null → authGuard redirige al login.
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

  // POST /auth/sync: crea il record User nel DB se è il primo login, aggiorna email/username altrimenti.
  // Non bloccante: se il backend è irraggiungibile il login Cognito è già avvenuto con successo.
  private async syncWithBackend(): Promise<void> {
    try {
      await firstValueFrom(this.authApi.authControllerSync());
    } catch {
      // non bloccante — il login ha già avuto successo con Cognito
    }
  }
}

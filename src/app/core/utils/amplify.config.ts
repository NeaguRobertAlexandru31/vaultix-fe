import { Amplify } from 'aws-amplify';
import { cognitoUserPoolsTokenProvider } from 'aws-amplify/auth/cognito';
import { defaultStorage, sessionStorage } from 'aws-amplify/utils';
import { environment } from '@env/environment';

const REMEMBER_ME_KEY = 'vaultix_remember_me';

export function configureAmplify(): void {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: environment.cognitoUserPoolId,
        userPoolClientId: environment.cognitoClientId,
        loginWith: { email: true },
      },
    },
  });

  const remembered = localStorage.getItem(REMEMBER_ME_KEY) !== 'false';
  cognitoUserPoolsTokenProvider.setKeyValueStorage(remembered ? defaultStorage : sessionStorage);
}

export function setRememberMe(remember: boolean): void {
  localStorage.setItem(REMEMBER_ME_KEY, String(remember));
  cognitoUserPoolsTokenProvider.setKeyValueStorage(remember ? defaultStorage : sessionStorage);
}

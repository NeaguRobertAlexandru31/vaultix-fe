import { Amplify } from 'aws-amplify';
import { environment } from '@env/environment';

export function configureAmplify(): void {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: environment.cognitoUserPoolId,
        userPoolClientId: environment.cognitoClientId,
        loginWith: {
          email: true,
        },
      },
    },
  });
}

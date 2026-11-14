export const COGNITO_ERROR_MAP: Record<string, string> = {
  UserNotConfirmedException: 'auth.error.not_confirmed',
  UsernameExistsException: 'auth.error.username_exists',
  NotAuthorizedException: 'auth.error.invalid_credentials',
  CodeMismatchException: 'auth.error.code_mismatch',
  ExpiredCodeException: 'auth.error.code_expired',
  LimitExceededException: 'auth.error.limit_exceeded',
  UserNotFoundException: 'auth.error.user_not_found',
};

export function getCognitoErrorKey(code: string): string {
  return COGNITO_ERROR_MAP[code] ?? 'auth.error.generic';
}

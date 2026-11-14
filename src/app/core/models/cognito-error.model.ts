export type CognitoErrorCode =
  | 'UserNotConfirmedException'
  | 'UsernameExistsException'
  | 'NotAuthorizedException'
  | 'CodeMismatchException'
  | 'ExpiredCodeException'
  | 'LimitExceededException'
  | 'UserNotFoundException';

export interface CognitoError {
  code: CognitoErrorCode | string;
  message: string;
}

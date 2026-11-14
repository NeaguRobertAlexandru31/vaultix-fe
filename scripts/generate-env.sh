#!/usr/bin/env bash
set -euo pipefail

ENV_FILE="$(dirname "$0")/../.env"
OUT_DIR="$(dirname "$0")/../src/app/environments"

if [ ! -f "$ENV_FILE" ]; then
  echo "ERROR: .env file not found at $ENV_FILE"
  exit 1
fi

source "$ENV_FILE"

mkdir -p "$OUT_DIR"

cat > "$OUT_DIR/environment.ts" <<EOF
export const environment = {
  production: false,
  cognitoUserPoolId: '${COGNITO_USER_POOL_ID}',
  cognitoClientId: '${COGNITO_CLIENT_ID}',
  cognitoRegion: '${COGNITO_REGION}',
  cognitoDomain: '${COGNITO_DOMAIN}',
  apiBaseUrl: '',
  appUrl: '${APP_URL}',
};
EOF

cat > "$OUT_DIR/environment.production.ts" <<EOF
export const environment = {
  production: true,
  cognitoUserPoolId: '${COGNITO_USER_POOL_ID}',
  cognitoClientId: '${COGNITO_CLIENT_ID}',
  cognitoRegion: '${COGNITO_REGION}',
  cognitoDomain: '${COGNITO_DOMAIN}',
  apiBaseUrl: '${API_BASE_URL}',
  appUrl: '${APP_URL}',
};
EOF

echo "Generated environment.ts and environment.production.ts"

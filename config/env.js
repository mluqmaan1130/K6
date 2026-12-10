export const ENV = {
  host: __ENV.K6_HOST || "qaXX.example.dev",
  appId: __ENV.K6_APP_ID || "0000",
  token: __ENV.K6_AUTH_TOKEN || "REPLACE_WITH_AUTH_TOKEN",
  euToken: __ENV.K6_EU_AUTH_TOKEN || "REPLACE_WITH_EU_AUTH_TOKEN",
  loginEmail: __ENV.K6_LOGIN_EMAIL || "user@example.com",
  loginPassword: __ENV.K6_LOGIN_PASSWORD || "REPLACE_WITH_PASSWORD",
};

export function wsUrl() {
  return `wss://${ENV.host}/websockets/v3?app_id=${ENV.appId}`;
}

# k6 WebSocket/HTTP performance tests

## Structure
- `config/env.js` - environment-driven config (no secrets committed)
- `lib/` - shared helpers
- `tests/` - k6 test scripts (one endpoint/flow per file)
- `tests/runner.js` - simple multi-scenario smoke runner

## Setup
Set environment variables before running:

```powershell
$env:K6_HOST="qaXX.example.dev"
$env:K6_APP_ID="YOUR_APP_ID"
$env:K6_AUTH_TOKEN="YOUR_AUTH_TOKEN"
$env:K6_EU_AUTH_TOKEN="YOUR_EU_AUTH_TOKEN"   # optional, for EU-only tests
$env:K6_LOGIN_EMAIL="user@example.com"        # for login test only
$env:K6_LOGIN_PASSWORD="YOUR_PASSWORD"        # for login test only
```

## Run
```powershell
k6 run tests/balance.js
k6 run tests/runner.js
```

## Notes
- Do not commit real tokens, passwords, or session cookies.
- `login.js` is an HTTP flow example and may need endpoint-specific adjustments per environment.

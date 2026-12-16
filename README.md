# Eneba Marketplace Frontend

Next.js App Router storefront for the Laravel marketplace API. Browse the catalog, compare seller offers, and complete a simulated purchase to receive digital keys.

## Local setup

Use Node.js 24 and npm. Set up the backend, including its application key and `PRODUCT_KEY_HMAC_SECRET`, using the setup guide in `eneba-backend/README.md`. Start Laravel and seed the demo catalog from that checkout.

```sh
./vendor/bin/sail up -d --wait
./vendor/bin/sail artisan migrate --seed
```

In this frontend checkout, install dependencies and start Next.js.

```sh
npm ci
cp .env.example .env.local
npm run dev -- --port 5173
```

Open [the frontend](http://localhost:5173). The backend example publishes Laravel at `http://localhost:8000` and sets `FRONTEND_URL` to `http://localhost:5173`. Use the same hostname for both apps so the browser can share the Laravel cookies across ports. If the running Sail container publishes a different port, check it with `./vendor/bin/sail ps` and set `NEXT_PUBLIC_API_ORIGIN` to the published origin in `.env.local`. Each request supplies its own path.

## API client

Use `getPublic` from `@/lib/api/public` for public GET requests from Server or Client Components. Use `requestInBrowser` from `@/lib/api/browser` for credentialed requests from Client Components. Both perform uncached requests. Supply query parameters through `query`, an abort signal through `signal`, and additional request headers through `headers` on browser calls. Browser writes send JSON when given a `body`. The client sends the decoded Sanctum CSRF cookie on writes and refreshes the cookie before retrying a rejected `419` once.

Request the full response shape using a plain type, `ApiResource<T>`, or `ApiPage<T>`. Set `response: "empty"` for successful responses with an empty body, including Laravel's empty `201` and `204` responses. `ApiError` exposes a failure kind, the HTTP status when available, and Laravel field errors when present. Cancellation preserves the original abort error. Refer to `eneba-backend/docs/openapi.yaml` for individual endpoints.

## Verification

```sh
npm run lint
npm run build
npx tsc --noEmit
```

With Laravel running, verify the API independently of the storefront. Substitute the published origin if it differs from the example.

```sh
curl -i -H 'Accept: application/json' http://localhost:8000/up
curl -i -H 'Accept: application/json' http://localhost:8000/api/homepage
curl -i -H 'Accept: application/json' http://localhost:8000/api/me
```

Expect `200` from health and homepage, a `data` array from homepage, and `401` from the account endpoint without a session cookie.

### Browser tests

The Chromium suite registers a fresh buyer, creates one simulated order, and uses one seeded demo key on a successful run. Use a disposable Laravel database with the demo catalog. To run a separate Sail stack from the backend checkout, give it its own Compose project and published ports. Use an existing local backend `.env` configured as described in the backend README, with `FRONTEND_URL=http://localhost:5173` and an application key and product-key HMAC secret.

```sh
export COMPOSE_PROJECT_NAME=eneba-e2e APP_PORT=8001 VITE_PORT=5175
export FORWARD_DB_PORT=13386 FORWARD_REDIS_PORT=16389
./vendor/bin/sail up -d --wait
./vendor/bin/sail artisan migrate --seed
```

Run `./vendor/bin/sail artisan schedule:work` and `./vendor/bin/sail artisan queue:work` in terminals using the same Compose settings. Use a fresh project name for a fresh database and stock. In the frontend checkout, install Chromium, build against the disposable API origin, and run the suite.

```sh
npx playwright install chromium
NEXT_PUBLIC_API_ORIGIN=http://localhost:8001 npm run build
npm run test:e2e
```

Playwright starts the production build at `http://localhost:5173`. To verify an already running demo deployment backed by disposable stock, set `E2E_BASE_URL` to its storefront URL before running the suite. Verify credentialed requests and the purchase flow there with its actual frontend and API origins before release.

## Deployment configuration

Set `NEXT_PUBLIC_API_ORIGIN` before the frontend build because Next.js embeds the value in browser code. Configure Laravel's `FRONTEND_URL` to the exact storefront origin. For sibling subdomains, use HTTPS, `SESSION_SECURE_COOKIE=true`, and a shared `SESSION_DOMAIN` so the storefront can read the CSRF cookie. If `SANCTUM_STATEFUL_DOMAINS` is overridden, include the storefront host and port. Verify credentialed requests against the deployed origins.

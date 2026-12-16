# Eneba Marketplace Frontend

Next.js App Router storefront for the Laravel marketplace API. Browse the catalog, compare seller offers, and create a buyer account or log in.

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

With Laravel running, verify the API independently of the starter page. Substitute the published origin if it differs from the example.

```sh
curl -i -H 'Accept: application/json' http://localhost:8000/up
curl -i -H 'Accept: application/json' http://localhost:8000/api/homepage
curl -i -H 'Accept: application/json' http://localhost:8000/api/me
```

Expect `200` from health and homepage, a `data` array from homepage, and `401` from the account endpoint without a session cookie.

## Deployment configuration

Set `NEXT_PUBLIC_API_ORIGIN` before the frontend build because Next.js embeds the value in browser code. Configure Laravel's `FRONTEND_URL` to the exact storefront origin. For sibling subdomains, use HTTPS, `SESSION_SECURE_COOKIE=true`, and a shared `SESSION_DOMAIN` so the storefront can read the CSRF cookie. If `SANCTUM_STATEFUL_DOMAINS` is overridden, include the storefront host and port. Verify credentialed requests against the deployed origins.

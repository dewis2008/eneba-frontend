This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Copy `.env.example` to `.env.local`. Set `FRONTEND_URL=http://localhost:3000`
in Laravel's environment so its CORS configuration allows the Next.js origin.
Start Laravel at `http://localhost:8000` and run the Next.js development server.

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Laravel API

Use `publicRequest` from Server Components for public reads. It uses the
server-only `API_BASE_URL`. Use `browserRequest` from Client Components for
session requests. For same-origin production, build with
`NEXT_PUBLIC_API_ORIGIN=` and route `/api/*` and `/sanctum/csrf-cookie` to Laravel
on the frontend origin.

Add endpoint functions alongside their features. Choose each return type from
the [Laravel routes](https://github.com/dewis2008/eneba-backend/blob/main/routes/api.php)
and [OpenAPI spec](https://github.com/dewis2008/eneba-backend/blob/main/docs/openapi.yaml).
Pass `response: "empty"` for bodyless successes such as login, registration,
and logout. For order creation, keep the same
`quote_token` and `idempotencyKey` when retrying the same purchase attempt.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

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

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Go API routes (experimental) + Vercel deploy

Every API route in this app is written in Go — there is no `route.ts`.
With `experimental.goRoutes: true` in `next.config.ts`, Turbopack compiles
each `route.go` into one native Go executable at build time:

| URL              | File                            | What it shows                      |
| ---------------- | ------------------------------- | ---------------------------------- |
| `/api/hello`     | `app/api/hello/route.go`        | `GET`, query params, `runtime.Version()` + pid proof |
| `/api/echo`      | `app/api/echo/route.go`         | `POST` JSON body (1 MiB cap)       |
| `/api/items/:id` | `app/api/items/[id]/route.go`   | Dynamic segment via `r.PathValue`  |

The homepage (`app/go-demo.tsx`) calls all three live, so on the deployed
site you can press **Ping Go** and see `go1.x` come back. Only the React UI
is TypeScript (`.tsx` pages/layout) — Next.js does not support `page.go`,
and React rendering always runs on Node.js. All backend/API code is `.go`.

### Run it locally (production mode)

Go 1.24+ must be on `PATH` for `next dev` / `next build` only — the compiled
routes need no Go toolchain at runtime.

```bash
npm run build
npm start          # http://localhost:3000
curl "http://localhost:3000/api/hello?name=you"
curl -X POST http://localhost:3000/api/echo -H 'content-type: application/json' -d '{"hello":"go"}'
curl http://localhost:3000/api/items/42
```

### Deploy on Vercel

No `vercel.json` or environment variables are needed — Vercel auto-detects
Next.js, and `next build` (Turbopack by default in Next 16.5, which Go routes
require) is the build command. One file *is* required: the committed root
`go.mod`. Vercel's build fails without it (`Go entrypoint … requires a
go.mod within the Next.js project`), even though local `next build` works
without one. It declares `go 1.24` (Next's minimum); all routes use only the
standard library, so there is no `go.sum`.

1. Push this repo to GitHub.
2. Vercel → **Add New Project** → import the repo → framework preset
   **Next.js** (auto-detected) → **Deploy**.
3. Open the deployment URL → homepage **Ping Go** card should show
   `runtime: "go1.x"`; also try `/api/hello` directly.

Caveats, honestly: `route.go` is experimental and “not recommended for
production” per the Next.js docs. Vercel's adapter builder provisions Go
and passed the Next.js team's hosted `route.go` tests on adapter previews
(next.js [#102602](https://github.com/vercel/next.js/pull/102602), on
16.5.0-canary.75), but the non-adapter builder does not provision Go yet
and the native-runtime Adapter API is not finalized until the feature is
stable. The first Vercel build of this app got as far as the Go entrypoint
check and failed only on the missing `go.mod` (now committed). If a future
log says Go itself is missing, that is the non-adapter builder limitation —
the same code self-hosts today with `npm run build && npm start`.
Known gap on Vercel adapter previews: rewrites *to* dynamic Go routes 404
(this app has no rewrites).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

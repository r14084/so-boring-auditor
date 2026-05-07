# Hono playbook

Hono-specific checks layered on top of generic Node checks in `audit-static`.

## Routing

- Route definitions: `app.get/post/put/patch/delete/all`, `app.on(method, path, handler)`, `app.route('/x', subApp)`.
- Hono is type-safe by default — flag handlers that cast `c.req.json()` to `any` or skip validation.
- `app.use('*', mw)` and `app.use('/api/*', mw)` are the auth/rate-limit attach points. Walk every route and figure out which middleware actually applies; pattern matching is simpler than Express but easy to get wrong with multiple `app.route()` mounts.

## Middleware

Things that should be present (Hono builtins or community equivalents):

- `secureHeaders()` from `hono/secure-headers` — Hono's helmet-equivalent.
- `cors()` with explicit `origin` — never `'*'` if `credentials: true`.
- `csrf()` from `hono/csrf` if cookie auth is used.
- `bodyLimit({ maxSize })` for any route that accepts uploads.
- `requestId()` and a logger for traceability.

## Validation

- `@hono/zod-validator` (or valibot/typebox equivalents) is the canonical pattern. A handler that calls `c.req.json()` without first running through a validator is a finding — type signatures lie about runtime safety.
- `c.req.param('x')` and `c.req.query('y')` return `string | undefined` — handlers that destructure without checking are bugs, often security-relevant.

## Runtime targets

Hono runs on Node, Bun, Deno, Cloudflare Workers, Vercel, and edge runtimes. Findings can vary:

- On Workers/edge: `process.env` may not exist (use `c.env`). Calls to `node:fs` will crash in prod.
- On Node + Fluid Compute: full Node API available, no edge constraints. The default Vercel target is now Fluid Compute (Node), not edge.
- Detect target from `wrangler.toml`, `vercel.ts`/`vercel.json`, or `Bun.serve` to decide which checks apply.

## Auth patterns

- `hono/jwt` middleware: confirm `secret` is from env, not hardcoded, and that there's no fallback string.
- Bearer token in Authorization header: standard, CSRF-safe.
- Cookie-based: needs `csrf()` middleware on state-changing routes; cookie attrs `httpOnly`, `secure`, `sameSite: 'Lax'` minimum.

## Performance Hono-isms

- Hono is fast by default — most perf wins are upstream (DB, downstream APIs). Look for sync I/O and N+1 in handlers as usual.
- `c.json(bigArray)` on huge responses — paginate.
- Middleware that does `await something` on every request when it could be cached — e.g. JWKS fetch on every request instead of caching.
- Streaming responses via `c.body(readable)` — flag handlers that buffer when they could stream.
- Cold start hostility (more relevant on edge/serverless): top-level imports of large libs.

# Express playbook

Express-specific checks layered on top of the generic Node checks in `audit-static`.

## Routing

- Route definitions live in `app.METHOD()`, `router.METHOD()`, `app.use()`, and any `app.use('/x', subRouter)` mounts.
- Mounted routers compose paths — when reporting file:line, also note the effective mounted path.
- `app.all()` and unparameterized `app.use(handler)` apply to every route — flag side effects there.
- `app.param()` runs once per param hit, often used to load a resource — check that it enforces ownership.

## Middleware order matters

A middleware that runs **after** the route handler does nothing for that route. Common mistakes:

- `app.use(rateLimit(...))` declared after the routes file is required.
- `app.use(cors(...))` declared after `app.use(routes)` — CORS preflights still work because they short-circuit, but `Access-Control-Allow-*` won't be applied to error responses.
- Custom auth middleware mounted on a sub-router but a sibling sub-router for the same domain forgot it. Cross-reference `SURFACE.md` for any unauthed sibling.

## Things that should be present

- `helmet()` near the top.
- `express.json({ limit: '<reasonable>' })` — default limit is 100kb but explicit is better; `limit: '50mb'` is a finding.
- `express.urlencoded({ extended: false })` unless you have a reason for `true`.
- Trust proxy: `app.set('trust proxy', 1)` if behind a reverse proxy, otherwise `req.ip` is wrong and rate limiters key on the proxy IP.
- A final error handler with the four-arg signature `(err, req, res, next)` — must NOT echo `err.stack` to the response in production.

## Things that should NOT be present

- `app.disable('x-powered-by')` should be on (helmet does this) — `X-Powered-By: Express` leaks framework.
- `app.use(express.static(...))` serving the source tree or anywhere with `.env` — flag if path could include dotfiles.
- `cors({ origin: '*' })` on routes that read auth cookies (incompatible with credentials anyway, but flag).
- `cors({ origin: true })` blindly reflects the Origin header — equivalent to `*` for CSRF purposes.

## Auth patterns

- Cookie-based session: needs CSRF protection on state-changing routes (POST/PUT/PATCH/DELETE). Look for `csurf` (deprecated but still common) or a custom double-submit pattern.
- JWT in Authorization header: usually CSRF-safe but check for fallback `req.cookies.token` — that re-introduces CSRF.
- Session cookies must be `httpOnly: true`, `sameSite: 'lax'` minimum, `secure: true` in prod.
- Passport strategies: `passport.authenticate('local', { failureRedirect })` without `failureMessage` leaks via redirect; check what failure routes do.

## Performance Express-isms

- `req.body` parsing on every route, even GETs — fine if `express.json` short-circuits on no Content-Type, otherwise CPU waste.
- Streaming a file via `res.send(fs.readFileSync(...))` instead of `fs.createReadStream(...).pipe(res)` — full file in memory.
- `app.use(compression())` should come before static + JSON routes; absent → 5–10× bytes on the wire.
- Default error handler returns HTML — JSON APIs should set `app.use((err, req, res, next) => res.json(...))`.

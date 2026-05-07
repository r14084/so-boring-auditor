---
name: audit-static
description: Phase 3 of the so-boring-auditor loop. Run static security and performance analysis on a Node backend — semgrep OWASP rules, eslint-plugin-security, custom AST checks for sync I/O / unsafe-eval / raw SQL / N+1 / missing rate limits. Cross-reference findings with the surface map from /audit-recon. Use after recon when the user runs /audit-static.
---

# Phase 3 — Static analysis (audit-static)

You are running the static analysis phase. Read `AUDIT.md`, `SURFACE.md`, and `DEPS.md` from previous phases. Apply the framework playbook (`playbooks/node/express.md` or `hono.md` — see what `AUDIT.md` says).

Your job is to find **concrete, located findings** — every finding gets a file:line. No vague "consider improving X" — point at the line.

## Tool config

If the audited repo is missing tool configs, copy from the package's `templates/` directory (semgrep.yml, gitleaks.toml, eslint-security.config.js) into `.audit/<date>/configs/`. Run tools against those configs — do not pollute the repo's own config files.

## Security checks

Run, then synthesize. **Do not just dump tool output** — dedupe, cluster, and reference the surface map.

1. **Semgrep**
   ```bash
   semgrep --config=p/owasp-top-ten --config=p/javascript --config=p/typescript \
     --json --output=.audit/<date>/semgrep.json --metrics=off .
   ```

2. **ESLint security plugin** — write a one-off config in `.audit/<date>/configs/`:
   ```bash
   npx -y eslint --no-eslintrc -c .audit/<date>/configs/eslint-security.config.js \
     --ext .js,.ts,.mjs,.cjs --format json -o .audit/<date>/eslint.json src/ || true
   ```

3. **AST / grep checks** that tools miss. For each, capture file:line:
   - `eval(`, `Function(`, `vm.runInNewContext` with user input.
   - Raw SQL string concatenation in `query(\`...\${userInput}...\`)`.
   - `child_process.exec` with concatenated user input (use `execFile` + array args instead).
   - SSRF: `fetch(req.body.url)` / `axios.get(req.query.target)` without allowlist.
   - Open redirects: `res.redirect(req.query.next)` without validation.
   - Missing CSRF protection on state-changing routes (only relevant if app uses cookie auth).
   - Hardcoded JWT secrets / fallback `process.env.JWT_SECRET || 'dev'`.
   - `crypto.createHash('md5')` or `'sha1'` for password storage (must be argon2/bcrypt/scrypt).
   - `Math.random()` used for tokens/IDs.
   - `req.body` deserialized into a Mongoose/Sequelize model without field allowlist (mass assignment).
   - Authentication: routes from `SURFACE.md` flagged as unauth that mutate state.
   - Authorization: handlers that read a resource by id without checking owner === req.user.
   - Rate limiting: `/login`, `/signup`, `/reset-password`, `/api/*` without `express-rate-limit` or equivalent.

## Performance checks (static)

For each, capture file:line and an estimated impact:

- Sync I/O in async handlers: `readFileSync`, `writeFileSync`, `execSync`, sync crypto.
- Unbounded list endpoints (no pagination, no `LIMIT`).
- N+1: a `for` / `.map` / `Promise.all` over query results that calls another query inside.
- Heavy work on the request path that should be queued (pdf generation, image processing, sending emails inline).
- Logging huge objects on every request (`console.log(req)` / `JSON.stringify(req.body)` of unknown size).
- Memory leaks: closures captured in module-scope arrays, growing maps without TTL.
- Missing compression / `etag` / `cache-control` headers on read endpoints.
- Cold-start hostility: top-level imports of huge libs (aws-sdk v2, moment, lodash full).

## Synthesis & ranking

For each finding write:

```
- ID: SEC-001
  Title: Open redirect via /auth/callback?next=
  File: src/routes/auth.ts:142
  Severity: High
  Confidence: High
  Why it matters: Phishing pivot — adversary sends victim a link that lands on your domain then bounces them to attacker.example/.
  Evidence: res.redirect(req.query.next) — no allowlist, no startsWith check.
  Fix: Validate `next` is a relative path or matches an allowlist of trusted hosts. Patch sketch included below.
  Patch:
    ```ts
    const next = req.query.next;
    const safe = typeof next === 'string' && next.startsWith('/') ? next : '/';
    res.redirect(safe);
    ```
```

Severity rubric:

- **Critical**: pre-auth RCE, auth bypass, secret exfiltration.
- **High**: post-auth privilege escalation, SSRF to internal, stored XSS, auth on wrong identity.
- **Medium**: missing rate limit on auth endpoints, mass assignment, insecure crypto, IDOR with low blast radius.
- **Low**: missing security headers, verbose error responses, unbounded list endpoint with auth.
- **Info**: stylistic / future hardening.

Performance findings get severity by latency impact:
- High: P99 increase > 500ms or event-loop block > 100ms.
- Medium: 100–500ms P99 or noticeable cold start regression.
- Low: < 100ms cumulative.

## Artifacts

Write to `.audit/<date>/`:

- `FINDINGS_SEC.md` — security findings, severity-sorted, each with file:line, evidence, fix sketch.
- `FINDINGS_PERF.md` — performance findings, same format.
- Raw scanner output (`semgrep.json`, `eslint.json`) preserved for traceability.

Update `## Status` in `AUDIT.md`.

## Output to the user

Counts by severity. Top 5 findings overall (security + perf interleaved by severity). Then: `Run /audit-report to compile the final report.`

## Do NOT

- Do not file findings without a file:line.
- Do not modify source files in this phase.
- Do not run dynamic probes (load test, ZAP) — those live in a future `audit-dynamic` phase.

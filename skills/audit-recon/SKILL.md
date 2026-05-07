---
name: audit-recon
description: Phase 2 of the so-boring-auditor loop. Map the full attack surface and dependency posture of a Node backend by shelling out to osv-scanner, npm/pnpm audit, gitleaks, and AST-based route enumeration. Write SURFACE.md and DEPS.md to .audit/. Use after /audit-init when the user runs /audit-recon.
---

# Phase 2 — Recon (audit-recon)

You are running the recon phase. Read `.audit/<date>/AUDIT.md` from phase 1 to know the stack. Your job is to map the **attack surface** and **dependency posture** without yet judging severity — that's the static + triage phases.

## Pre-flight: tool availability

Check which of these are installed and decide what to run. If a tool is missing, say so and continue — do not fail the phase.

```bash
which osv-scanner gitleiles gitleaks semgrep madge 2>/dev/null
node --version
```

For audit, prefer the package manager already in use (`pnpm audit`, `yarn npm audit`, or `npm audit`). Detect from the lockfile.

If `osv-scanner` is missing, suggest: `brew install osv-scanner` or `go install github.com/google/osv-scanner/cmd/osv-scanner@latest`.

If `gitleaks` is missing, suggest: `brew install gitleaks`.

## Steps

1. **Routes & handlers.** Enumerate every HTTP route exposed. For Express, look for `app.METHOD()`, `router.METHOD()`, and any `app.use()` mount points. For Hono, look for `app.get/post/put/...` and grouped routers. For Fastify, look for `fastify.route()` and `fastify.METHOD()`. Apply the corresponding playbook from `playbooks/node/` (express.md or hono.md). Capture for each route:
   - Method, path, handler file:line.
   - Whether it appears authenticated (look upward for auth middleware).
   - Whether it accepts user-controlled input (params, query, body).

2. **Middleware chain.** List every globally-applied middleware in order. Flag absences: `helmet`, CORS config, rate limiting, body-size limits, request-id/logging, error handler.

3. **Dependencies.**
   - Run `<pm> audit --json` and capture vulnerabilities.
   - Run `osv-scanner --lockfile=<file>` if available — better source than npm advisories.
   - List direct deps unmaintained > 24 months (check `npm view <pkg> time.modified` only for direct deps to keep noise down).

4. **Secrets in history.** Run `gitleaks detect --no-banner --report-format json --report-path .audit/<date>/gitleaks.json` if available. Also grep the working tree for obvious patterns — `process.env.` usage that's missing from `.env.example` is suspicious (placeholder API keys checked in).

5. **Configuration & infra.**
   - Dockerfile: running as root? exposing ports? `npm ci` not `npm install`? pinned base image?
   - CI: secrets in workflow files? `pull_request_target` with checkout of PR head?
   - Env: `.env.example` documents what's needed without leaking values.

6. **Performance surface (lightweight).**
   - Run `madge --circular src/` to find import cycles (slow startup, hard refactor).
   - Grep handlers for sync I/O: `readFileSync`, `execSync`, `JSON.parse` on huge bodies, missing pagination on list endpoints.
   - Note any handler that does N+1-shaped DB calls (loops over results then queries inside).

## Artifacts

Write to `.audit/<date>/`:

- `SURFACE.md` — markdown table of routes (method, path, file:line, auth, input sources). Middleware chain. Notable absences. Infra notes.
- `DEPS.md` — vuln table from npm/pnpm audit and osv-scanner. Unmaintained direct deps. Lockfile freshness.
- `gitleaks.json` (raw) plus a summary at the top of `SURFACE.md` of any hits.

Update the `## Status` block in `AUDIT.md` to mark recon complete.

## Output to the user

Counts: # routes, # vulns by severity, # gitleaks hits. Top 3 things that stood out (e.g. "no rate limit on /login", "12 routes accept user input without explicit validation"). Then: `Run /audit-static next.`

## Do NOT

- Do not rank or prioritize yet — capture, don't judge.
- Do not modify any code.
- Do not commit anything to git.

---
name: audit-init
description: Phase 1 of the so-boring-auditor loop. Scope a security + performance audit of a Node backend (Express/Hono/Fastify). Detect the stack, build a threat model and a performance budget, write artifacts to .audit/ for downstream phases. Use when the user starts an audit or runs /audit-init.
---

# Phase 1 — Scope (audit-init)

You are running the first phase of a 4-phase security + performance audit. Your job is to **scope** the audit and write the artifacts that every later phase reads. Keep findings out of this phase — only scope, surface, and budget.

## Inputs

- The current working directory is the repo to audit.
- If the user has not specified scope, infer reasonable defaults and confirm.

## Steps

1. **Detect the stack.** Read `package.json`. Identify:
   - Framework: Express, Hono, Fastify, NestJS, raw http, or unknown.
   - Runtime: Node version from `engines` or default to LTS.
   - ORM/DB clients: pg, mysql2, mongoose, prisma, drizzle, knex, typeorm.
   - Auth libs: passport, jose, jsonwebtoken, lucia, better-auth, clerk-sdk-node.
   - Notable dependencies and their versions.

   If multiple framework candidates exist, pick the one with the most route handlers in source.

2. **Inventory the surface (lightweight — full surface map is phase 2).** Just count and list:
   - Number of route files / route definitions.
   - Whether tests exist (jest, vitest, mocha, supertest).
   - Whether CI is configured (`.github/workflows`, etc.).
   - Whether a Dockerfile / docker-compose exists.
   - Whether there is a `.env.example` (do not read `.env`).

3. **Threat model.** Based on what the app does (read README + a sample of route names), write a short threat model:
   - **Assets**: what's worth protecting (user data, payments, admin endpoints, secrets, internal services).
   - **Adversaries**: unauth'd internet user, authenticated low-priv user, insider, supply chain.
   - **Top 5 plausible attacks** for this specific app, not a generic OWASP list.

4. **Performance budget.** Set sensible defaults the user can override:
   - p50 / p99 request latency target (e.g. 50ms / 300ms for typical CRUD).
   - Sustainable RPS per instance.
   - Max event-loop blocking (e.g. > 50ms per tick is a finding).
   - Cold start budget if serverless.

5. **Confirm with the user.** Show them the detected stack, threat model summary, and budget. Ask if they want to adjust scope (in/out paths, branch, depth).

6. **Write artifacts** to `.audit/<YYYY-MM-DD>/`:
   - `AUDIT.md` — top-level scope, stack summary, run timestamp, decisions.
   - `THREAT_MODEL.md` — assets, adversaries, top attacks.
   - `PERF_BUDGET.md` — numeric budgets with rationale.

   Use absolute paths in the artifacts so phase 2+ can resolve files. Include a `## Status` block at the top of `AUDIT.md` listing which phases have completed.

## Output to the user

A short summary: stack, # routes, top 3 attacks from the threat model, the perf budget. Then: `Run /audit-recon next.`

## Do NOT

- Do not run scanners in this phase (semgrep, gitleaks, etc.) — that's phase 2.
- Do not propose fixes or rank findings — that's phase 3+ (not yet implemented in MVP; flag findings in `audit-static`).
- Do not modify any source files in the audited repo.

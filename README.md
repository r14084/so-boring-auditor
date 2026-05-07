# so-boring-auditor

Spec-driven **security + performance audits** for Node backends, distributed as skills and slash commands for AI CLIs.

Inspired by [GSD](https://github.com/gsd-build/get-shit-done): the workflow lives in markdown skills and persistent artifacts, not in a black-box binary. Each phase runs in a fresh subagent context to dodge context rot. The package itself is just an installer that copies skills + slash commands into your AI CLI.

## Install

```bash
npx so-boring-auditor@latest
```

You'll be asked which runtimes to install for and whether to install **globally** (so the skills follow you across repos) or **into the project** (checked-in alongside the audited code).

Supported runtimes:

- **Claude Code** — `~/.claude/skills/audit-*/` and `~/.claude/commands/audit-*.md`
- **Codex** — `~/.codex/prompts/audit-*.md` plus an `AGENTS.md` snippet
- **Cursor** — `.cursor/rules/audit-*.mdc`

## How to use

In the AI CLI, from inside the repo you want to audit:

```
/audit            run the full 4-phase loop
/audit-init      phase 1 — scope, threat model, perf budget
/audit-recon    phase 2 — surface map, dep CVEs, secrets
/audit-static  phase 3 — semgrep + eslint-security + AST checks
/audit-report  phase 4 — compile REPORT.md, optional patch branch
```

Every phase reads and writes shared artifacts in `.audit/<date>/` so a long audit doesn't depend on a single conversation's context.

## What's checked (v0.1)

**Security**
- OWASP Top 10 via semgrep + eslint-plugin-security
- AST/grep checks: eval, command injection, SSRF, open redirect, weak crypto, mass assignment, missing CSRF, hardcoded secrets, fallback secrets
- Auth coverage: every routed handler vs. middleware chain
- Dependency CVEs: `osv-scanner` + `npm/pnpm audit`
- Secrets in git history: `gitleaks`

**Performance**
- Sync I/O in handlers
- Unbounded list endpoints
- N+1 query shapes
- Heavy work on the request path
- Missing compression / caching headers
- Cold-start hostility (large top-level imports)

**Stack-aware playbooks**
- Express
- Hono
- Fastify (next iteration — currently uses generic Node checks)

## What's NOT checked yet

- Dynamic probes (load test, ZAP baseline) — `audit-dynamic` phase planned for v0.2.
- Triage-with-CVSS as its own phase — currently rolled into `audit-static`.
- Non-Node stacks. v0.1 is Node-only (Express/Hono).

## Required tools

The skills shell out to scanners installed locally. Install what you have:

```bash
brew install osv-scanner gitleaks semgrep
# ESLint and madge are pulled via npx at run time
```

If a scanner is missing, the skill skips it and surfaces the install command — no hard-fail.

## Develop

```bash
npm install
npm run dev      # run CLI from source
npm run build    # tsup → dist/cli.js
```

The skills/commands/playbooks/templates directories are the actual product. The TypeScript CLI in `src/` is just the installer that copies them into the AI runtime's expected paths.

## License

MIT.

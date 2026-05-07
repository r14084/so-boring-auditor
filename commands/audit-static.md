---
description: Phase 3 — static security + performance analysis. Semgrep OWASP, eslint-security, custom AST checks. Writes FINDINGS_SEC.md + FINDINGS_PERF.md.
---

Invoke the `audit-static` skill on the current repo.

Read `AUDIT.md` and `SURFACE.md` first. If either is missing, tell the user which earlier phase to run.

$ARGUMENTS

Follow the skill exactly. Every finding must include file:line — no vague advice. End by telling the user to run `/audit-report`.

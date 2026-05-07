---
description: Phase 2 — map attack surface and dependencies. Run osv-scanner, npm audit, gitleaks. Write SURFACE.md + DEPS.md.
---

Invoke the `audit-recon` skill on the current repo.

Read `.audit/<date>/AUDIT.md` first to know the stack. If `AUDIT.md` is missing, tell the user to run `/audit-init` first.

$ARGUMENTS

Follow the skill exactly. Do not assess severity yet — just enumerate. End by telling the user to run `/audit-static`.

---
description: Phase 1 — scope the audit. Detect stack, build threat model + perf budget, write .audit/<date>/AUDIT.md.
---

Invoke the `audit-init` skill on the repo at the current working directory.

Optional argument: scope hint (e.g. "auth flows only", "ignore /admin", "focus on perf"):

$ARGUMENTS

Follow the skill's instructions exactly. Do not run scanners. Do not propose fixes. End by telling the user to run `/audit-recon`.

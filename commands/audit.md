---
description: Run the full so-boring-auditor loop (init → recon → static → report) on the current Node backend.
---

Run the complete so-boring-auditor 4-phase loop on the repo at the current working directory.

For each phase, invoke the matching skill (`audit-init`, `audit-recon`, `audit-static`, `audit-report`) **in a fresh subagent context** so context rot does not accumulate across phases. After each subagent returns, read its summary and persist any state to `.audit/<date>/` before kicking off the next phase.

If the user passed an argument, treat it as the audit scope hint (e.g. "auth only", "perf only", "everything"):

$ARGUMENTS

Pause after `audit-init` to confirm scope with the user before continuing. Pause again after `audit-static` to ask whether they want patches generated in `audit-report`.

If at any phase a required tool (semgrep, gitleaks, osv-scanner) is missing, surface the install command and ask whether to skip that check or pause until installed. Do not block forever.

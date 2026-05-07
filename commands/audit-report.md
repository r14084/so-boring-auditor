---
description: Phase 4 — compile final REPORT.md from .audit/ artifacts. Optionally generate a patch branch with mechanical fixes.
---

Invoke the `audit-report` skill on the current repo.

Read all artifacts from `.audit/<date>/`. If `FINDINGS_SEC.md` or `FINDINGS_PERF.md` is missing, tell the user to run `/audit-static` first.

$ARGUMENTS

Before generating, ask the user: "Generate a patch branch with auto-fixable items, or report only?" Default: report only.

Do not push. Do not commit on the user's main/working branch.

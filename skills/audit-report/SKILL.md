---
name: audit-report
description: Phase 4 of the so-boring-auditor loop. Compile the final audit report from artifacts in .audit/<date>/. Generate REPORT.md (executive summary + sortable findings table + appendices) and optionally a patch branch with auto-fixable items. Use after /audit-static when the user runs /audit-report.
---

# Phase 4 — Report (audit-report)

You are running the final phase. Read everything from `.audit/<date>/`:

- `AUDIT.md`, `THREAT_MODEL.md`, `PERF_BUDGET.md`
- `SURFACE.md`, `DEPS.md`
- `FINDINGS_SEC.md`, `FINDINGS_PERF.md`
- Raw scanner outputs

Your job is to **synthesize**, not transcribe. The report should be readable in one sitting by a tech lead who hasn't followed the audit.

## Steps

1. **Triage.** For every finding, compute a `priority` = severity × exploitability × reachability:
   - Severity: critical=4, high=3, medium=2, low=1.
   - Exploitability: pre-auth=3, post-auth=2, requires-privilege=1.
   - Reachability: routed handler from `SURFACE.md`=3, called from a routed handler=2, dead/internal=1.
   - Tiebreak by ease of fix (fast fixes float up).

2. **Cluster.** Findings that share a root cause (e.g. five routes all missing the same auth middleware) collapse into one item. Note the count and list the leaf locations as evidence.

3. **Patch generation (optional).** Offer the user a choice:
   - **No patches** — just the report.
   - **Suggested patches in a branch** — create a new branch `audit/<date>` and write fix commits, one per cluster, with the finding ID in the message. Do NOT push. Do NOT touch main.
   - Only auto-patch findings where the fix is mechanical and well-defined (add `helmet()`, replace `md5` with `bcrypt.compare`, replace `Math.random()` for tokens with `crypto.randomBytes`). Anything that requires judgement stays as a TODO comment in the report, not in code.

4. **Generate the report.**

## Report structure

`.audit/<date>/REPORT.md`:

```markdown
# Audit Report — <repo name>

_Generated <timestamp> by so-boring-auditor v0.1.0_

## TL;DR

<3 bullets: top risk, top perf issue, overall posture verdict (sound / needs-work / urgent)>

## Scope

<paragraph from AUDIT.md: what was looked at, what wasn't, branch, commit sha>

## Numbers

| Severity | Security | Performance |
|---|---|---|
| Critical | N | — |
| High | N | N |
| Medium | N | N |
| Low | N | N |

## Top 10 (priority-ranked)

<table: priority, ID, title, file:line, fix-effort>

## Findings — Security

<full FINDINGS_SEC.md content, priority-sorted, deduped by cluster>

## Findings — Performance

<full FINDINGS_PERF.md content, priority-sorted, deduped by cluster>

## Dependencies

<DEPS.md summary + table of CVEs with affected versions and fix versions>

## Appendix A — Surface map

<SURFACE.md routes table>

## Appendix B — Threat model

<THREAT_MODEL.md verbatim>

## Appendix C — How this audit was run

- Tools used and versions
- Configs used (link to .audit/<date>/configs/)
- What was NOT checked (out of scope, blockers)
```

5. **Write a one-pager** at `.audit/<date>/SUMMARY.md` — a 1-page exec version (no findings, just numbers + verdict + top 5).

6. **Update `## Status` in `AUDIT.md` to mark report complete.**

## Output to the user

Print the TL;DR + the Top-10 table. Tell them the report is at `.audit/<date>/REPORT.md`. If patches were generated, name the branch and the commit count.

## Do NOT

- Do not push to any remote.
- Do not commit on the user's main branch.
- Do not invent findings that aren't in the artifacts. If something feels missing, say so in "How this audit was run" — don't fabricate.
- Do not write the report if `FINDINGS_SEC.md` and `FINDINGS_PERF.md` don't exist — tell the user to run earlier phases.

# v2.2 sprint plan — opchain optimized for Grok

**Date** 2026-12-02 · **Skill** oc-app-architect `/oc-roadmap` · **Status:** APPROVED by the owner 2026-12-02 (r3, revised after Codex r1 71 and r2 79) · **Source:** `spec/` (merged #701) and the scope doc (#700).

This plan is built from the risk-first draft, with fixes and ideas from the other two drafts and from three judges. It was then revised against two gap reviews, each checked line by line in the repo, and r2 and r3 apply the Codex r1 and r2 findings that verifiers confirmed in the repo (Review log). Effort figures are ranges, not commitments. They assume a busy machine: the commit gate takes about 5 min per tree, CI about 15 min per round, and PRs land one at a time.

**Naming.** OQ1–OQ19 are this plan's questions (OQ12–OQ18 were new in r2, OQ19 is new in r3). D1–D9 are plan defaults the owner confirms when the sprint that needs them starts (Open for the owner). The spec's binding decisions are always written spec Q1–Q6.

## Goal

**Goal.** Ship v2.2.0 "opchain optimized for Grok". On a real Grok Build install, the opchain plugin brings back session state and an acting next-skill pointer. oc-update and /install know Grok. The Git commit gate is shown to deny under Grok. oc-grok-api and the Grok cost and agent-forge rows ship, and Grok can run as a read-only evaluator lane. Scope is A2, A3, A5, B1, B3, B4, B5 and C1–C3, and nothing else.

**Done when** all of these hold:

1. A signed tag `v2.2.0` sits on the merged release commit. `check-release-tag` passes with `--local` and against origin, and `release-sequence` passed its pre-merge (as one command, Lighthouse reports kept local), pre-tag and post-tag stages.
2. Staging and production `/api/health` report that commit. `/skills.json` reports `catalogVersion` 2.2.0 with 37 oc- skills. `smoke:prod` is green.
3. The release PR carries the S10 laptop report and the AC-3.3 route-eval report under `docs/evidence/` (OQ11). It also carries one acceptance handoff with all 20 checks, AC-1.1 to AC-5.3. The pre-deploy code audit and security posture are bound to the release tree. AC-3.3 and AC-4.4 count as PASS once their run and outcome are committed (Errata E2). A FAIL ships only on the owner's recorded decision.
4. `site.feature.grok-install` is true on main, flipped in that same release PR (spec Q6). The one exception: if any of AC-3.1 to AC-3.4 is not PASS, the flag stays false and the items marked † in S11 step 4 do not ship (a HEAD move in AC-3.2 goes to OQ13). The release can still ship.
5. On the PR-10 plugin tree, before merge, the shipped Stop default ran live and Grok listed the plugin's evaluator agent, and the mirror's plugin hash-matched that tree after merge (OQ17). The Grok deny path was checked live in S10.
6. `.github/monitoring/release-baseline.json` has `release` = v2.2.0, no `runtime` block, and `spec/` and `.grok/` in `nonDeployPathPrefixes`. The baseline PR is merged and Canary is green on it.
7. No ow- output shipped, and `OPCHAIN_SHIP_WORK` stays unset.

## Plan at a glance

- [ ] S0 Plan PR and stale-state cleanup — Sonnet — CLAUDE 1.5–2.5 | USER 0.6–0.85 — approved 2026-12-02; every gate question is answered
- [ ] S1 Grok reality spike (laptop L1) — Opus (probe kit) + Fable (baseline, debrief) — CLAUDE 5.75–7 | USER 1.5–2.5 — depends on S0 approved, the OQ1 key set up
- [ ] S2 Stop channel for Grok — Opus — CLAUDE 8.5–11.5 | USER 0.4 — depends on S1 (P1, P2), S0 merged, OQ3, OQ11, D1, D3, D8
- [ ] S3 Generated when-to-use — Sonnet — CLAUDE 4–6 | USER 0.2 — depends on S1 (P3), S0 merged
- [ ] S4 Acceptance harness and route-eval on Grok — Opus — CLAUDE 13–16.75 | USER 0.4 — depends on S1 (P0, P1, P4, P5, P6, P7, P9, captures), PR-2 and PR-3 merged before PR-4 lands, D7, OQ17 (OQ15, OQ18 and OQ19 only if S1 trips them)
- [ ] S5 oc-grok-api, Grok cost tiers, agent-forge reference, B5 evidence — Sonnet — CLAUDE 11.75–14.75 | USER 0.6 — depends on S1 (P7, P8), S3 merged, OQ11, D2, D4, D6, D9
- [ ] S6 oc-update --target=grok and doctor — Sonnet — CLAUDE 6.5–8.5 | USER 0.2 — depends on S1 (P6), S3 and S4 merged, D5
- [ ] S7 /install Grok flow behind the flag, 2.2 re-point — Sonnet — CLAUDE 7.5–10 | USER 0.6 — depends on S1 (P6), S5 merged, OQ4
- [ ] S8 Grok evaluator and reviewer lane — Opus — CLAUDE 9.75–12.25 | USER 0.4 — depends on S1 (P7), S4 merged, S5 and S6 merged before its PR opens, OQ6, OQ8, OQ9, OQ16
- [ ] S9 Combined cleanup PR, with the ow-era tripwires moved from S0 — Sonnet — CLAUDE 3.25–4.75 | USER 0.3 — depends on PR-2 to PR-8 merged, the §2a wording OK
- [ ] S10 Acceptance run on main and the A4 decision (laptop L2) — Fable — CLAUDE 3.25–5.25 | USER 2.1–2.6 — depends on S9 merged
- [ ] S11 Release cut v2.2.0 (laptop L3) — Sonnet + Opus audits — CLAUDE 11.5–15 | USER 3–4 — depends on S10, OQ7, OQ9

**Totals.** CLAUDE 86.25–114.25h, USER 10.3–13.05h, summed from the rows above: CLAUDE 1.5+5.75+8.5+4+13+11.75+6.5+7.5+9.75+3.25+3.25+11.5 = 86.25 to 2.5+7+11.5+6+16.75+14.75+8.5+10+12.25+4.75+5.25+15 = 114.25; USER 0.6+1.5+0.4+0.2+0.4+0.6+0.2+0.6+0.4+0.3+2.1+3 = 10.3 to 0.85+2.5+0.4+0.2+0.4+0.6+0.2+0.6+0.4+0.3+2.6+4 = 13.05. (r2's rows summed to 83.5–111 and 10.3–13.05.) Non-recommended answers add: OQ8 option 2 +2–3h (S8), OQ9 option 3 +1–2h (S8), OQ17 option 2 +0.5h (S4), D1's fetch +1.5–2h (S2), D9's hold +2–4h. Paid spend is about $1.25–3.60 without the rest of the route eval, and about $3.25–11 with it on grok-4.3 (OQ1 decided: one capped key; at most about 183 rows join by the hash rule, and the 40 smoke rows are not re-billed). The calendar is about 3–4 weeks. It is set by the three laptop sessions and serial landing, not by Claude hours. The spec's 39h / 6.5h left out evaluator rounds at the 8.5 bar, landing, the cut, and the catalog-wide tests a new skill trips.

**Waves.** At most 3 heavy local builders run at once, on disjoint files.

- Wave 0: S0. S1's probe kit is built in scratch at the same time.
- L1: the S1 laptop session.
- Wave 1: S2, S3, S4 (PR-4 lands after PR-2 and PR-3).
- Wave 2: S5, S6.
- Wave 3: S7, S8. S8's edit to `skills/oc-app-architect/SKILL.md` waits for PR-5, and its edit to `scripts/grok-acceptance.mjs` waits for PR-6.
- Then S9, L2 (S10) and L3 (S11).

**PR queue.** PRs land one at a time: merge one, rebase the next, re-bind pr-docs-v1 and pr-readiness-v1, re-run `evidence:pr`.

PR-1 (S0) → PR-R (ow-tools removal, own session) → PR-2 (S2) → PR-3 (S3) → PR-4 (S4) → PR-5 (S5) → PR-6 (S6) → PR-7 (S8) → PR-8 (S7) → PR-9 (S9) → a fix PR only if S10 needs one → PR-10 (release) → PR-11 (baseline).

- **PR-R, the ow-tools removal (owner, 2026-12-02).** The owner shelved ow-tools and wants its code out of this public repo. It is not part of the 2.2 goal and its hours are not in the totals. Its own session does it after PR-1 merges and before PR-2 opens, so later sprints build on a repo without it.
  - First copy the code and its history to a new private repo, `ainatx/ow-tools` (owner's OK given).
  - Then remove `plugins/ow-tools/`, `tests/ow-tools/`, its scripts, and the ow- skill test scripts and tests that load its code. The ow- skill text stays.
  - Old versions, tags and the one fork keep the code. History is not rewritten.
  - The session lists what else names ow-tools (oc-update's `--with-plugins=ow-tools`, the mirror workflow, `mirror/README.md`, `mirror/SECURITY.md`, the work zip, the Jev files) and asks the owner about anything users can see.
  - The Dependabot PRs #687, #688 and #693 close, because their files are gone. So does the Pillow and certifi fix (F-001).
- Inside a wave, the first PR whose evaluator passes lands first. Hard orders override that and the trailing rule below: PR-2 and PR-3 land before PR-4 (PR-4 runs S2's privacy test and edits the oc-release-ops SKILL.md that PR-3 regenerates); PR-3 lands before PR-4, PR-5, PR-6 and PR-7; PR-4 → PR-6 → PR-7 for `scripts/grok-acceptance.mjs`.
- A sprint that trails its wave by more than a day does not hold the queue. The next ready PR lands.
- **Shared serial files.** Every PR rewrites `.checkpoints/oc-app-architect.checkpoint.json`. `.bugcheck.json` is the second shared file: PR-2, PR-3, PR-6 and PR-10 change it, and PR-5 and PR-9 may. `.opchain/qa.yaml` is the third: PR-2, PR-3, PR-6 and PR-7 each append rows, and the later PR rebases keeping both. Each landing budgets a checkpoint rebase and, where a pinned file moved, a re-digest after the rebase.
- **Generated files.** `src/generated/mcp-catalog.json` (PR-2 under D8, PR-5, PR-7 and PR-10), `plugins/opchain/hooks/route-spec.json` and the bundle copies are regenerated after each rebase, never hand-merged.

**How each sprint runs.**

- **Contract.** Opus writes every sprint contract, including those for Sonnet sprints, because contracts are design work. It goes in `sprints/release-2.2/s<n>/contract.md` (new), citing its AC lines and the Errata it relies on. The owner's standing contract approval applies, with a veto window.
- **Rounds.** The Generator runs on the model named for its sprint. A fresh, skeptical Opus Evaluator grades each round, and the pass bar is 8.5/10 on every criterion. Reports go in `sprints/release-2.2/s<n>/eval-round-M.md` (new). S0 is the exception: PR-1's scope is fixed, so its contract and eval report stay in `/scratch/` (gitignored), and the scores and verdict are recorded in the oc-app-architect checkpoint with no file reference.
  - Budget 3–4 rounds for S2, S4 and S8, and 2–3 for the rest. The standing round cap for checker-only majors applies.
  - Builders commit at most once or twice per round.
  - Only one agent runs the gate or vitest on the machine at a time.
- **Reviews.** Security review runs alongside eval round 1 for S2, S4, S6 and S8, and as a light pass for S5. S5 also gets a light oc-ux-engineer pass, because it adds a site page and changes the pipeline builder. S7 and S11 get the oc-ux-engineer Design Evaluator.
- **Minors.** Minor findings go to S9, one combined cleanup PR, which is evaluated like any other.
- **Commits and PRs.** Every commit goes through the enrolled pre-commit verifier, never `--no-verify`. Every PR binds pr-docs-v1 and pr-readiness-v1 and passes `npm run evidence:pr` before push. The owner squash-merges (human DCO).
- **Pinned files.** `.bugcheck.json` `verification.scan_exceptions` pins a sha256 per file, and a stale digest makes the enrolled verifier refuse the commit (`scripts/verify-candidate.mjs:519-521`). Pinned today, among others: both oc-bug-check `SKILL.md` copies, `tests/audit-commit/compatibility.test.js`, `tests/route-eval.test.js`, `tests/route-hook.test.js` and `tests/route-dispatch.test.js`. A sprint that changes a pinned file recomputes its digest (`shasum -a 256 <path>`) in the same commit, and its contract names `.bugcheck.json`.
- **Grok captures.** `ainatx/opchain` is public, and `plugins/` is force-pushed to the public mirror and into consumers' plugin caches. Raw captures carry home paths, session and request ids, prompt text and assistant text.
  - Every capture is normalised by script before it leaves scratch: paths become `$HOME`, `$REPO` or `$TMPDIR`, ids and timestamps become fixed values, and free text becomes synthetic markers. Text chunks are joined per round. A marker keeps only the fixed opchain strings a check reads: the pointer, the verifier FAIL line and planted marker, `skill_invoked:`, the out-dir paths, and oc- skill ids. The privacy test accepts those and nothing else. Captures are never hand-edited.
  - The one exception is the B5 record (S1 P8). Only its response id, outcome, model and cost leave scratch. The id stays verbatim because AC-4.4 needs it, and the privacy test allows exactly that one `response_id` field.
  - `scripts/lint-internal-refs.mjs` does not match the full home path, so a privacy Vitest does (S2).
- **Local plugin installs.** Every local-path install of the opchain plugin (S1 P0, P4–P7, and the harness's `--real` mode) comes from a clean worktree detached at origin/main, or at the PR-10 head for S11's pre-merge checks. The main checkout sits at e7b0ffb3, behind origin/main, with 83 untracked paths, three of them under `plugins/opchain/skills/`. An install from it is not the shipped plugin.
- **Checkpoints.** Progress lives in the single `.checkpoints/oc-app-architect.checkpoint.json`. There are no per-lane checkpoint files, because `scripts/checkpoint.mjs:380-383` rejects a filename that does not match its skill. Each sprint records `ux_eval_ref` and `security_review_ref`. Every `acceptance` call also passes `--verdict` and `--source sprints/release-2.2/s<n>/eval-round-M.md` (S11's source is its own report), or the CLI refuses it (`scripts/checkpoint.mjs:1572-1581`).
- **Grok and xAI steps.** They run only in the owner's own terminal on the laptop. Claude hands over one command at a time, after checking its precondition. No agent session runs them. `XAI_API_KEY` stays in that shell, never in the repo, `.dev.vars`, GitHub Actions or the Worker.
- **Paid steps.** Each one prints its cost first. There is no paid test of an unverified guess: the root cause, the cheapest isolated test and its cost come first. Stop after two same-symptom failures.
- **Review-gates timing.** Review-gates step 0a's execution and step 0b stay out of the window from S1 to PR-11 (docs/plans/2026-11-27-review-gates-build-plan.md:209).
  - 0a touches the laptop's PATH and any Grok sign-in, and its rollback revokes that sign-in. That could change the binary or the auth this plan pinned. If 0a must run inside the window, it leaves the pinned grok binary and the OQ1 auth untouched.
  - 0b revokes Grok sign-ins and changes who merges, tags and deploys. If 0b starts earlier, S11's mechanics are re-planned.
  - #699 is only 0a's checklist, and may land any time outside the freeze.

## Owner touches

| Sprint | Laptop session | Paid runs (estimate) | Merges | Deploys | Other |
|---|---|---|---|---|---|
| S0 | none | none | PR-1 | none | Done 2026-12-02: plan approved, gate questions answered |
| S1 | L1, 1.5–2.5h | ≈ $0.20–0.70: about 15–17 short runs, 3 synthetic route prompts and 1 tool-denial run, B5 ≈ $0.005 | none | none | `grok update`; set up the capped key (OQ1) with Grok signed out; export the probe sentinel variable; the S1-debrief questions only if a trigger trips |
| S2 | none | none | PR-2 | none | Contract veto window; S2-start questions OQ3, OQ11, D1, D3, D8 |
| S3 | none | none | PR-3 | none | Hold Dependabot #694 and #696 until after the cut |
| S4 | none | none | PR-4 | none | S4-start questions D7, OQ17 (OQ15, OQ18 and OQ19, if S1 raised them, are settled at the S1 debrief) |
| S5 | none | none | PR-5 | none | Review the oc-grok-api copy and the README rows; S5-start questions D2, D4, D6, D9 |
| S6 | none | none | PR-6 | none | S6-start question D5 |
| S7 | none | none | PR-8 | none | Answer OQ4 at S7 start; eyeball a local preview with the flag forced on, including both architecture diagrams; rename milestone 4 on the public repo per OQ4 |
| S8 | none | none | PR-7 | none | S8-start questions OQ6, OQ8, OQ9, OQ16 |
| S9 | none | none | PR-9 | none | OK the RELEASING §2a and CLAUDE.md:122 wording |
| S10 | L2, 2.1–2.6h | Acceptance ≈ $0.45–0.75, reserved against $1; route smoke ≈ $0.55–2; the remaining ≈ 143 rows ≈ $2–7.50 only on your go | fix PR only if needed | none | A4 decision; go or stop on the rest of the route eval; OQ13 if an AC-3.2 run moved HEAD |
| S11 | L3, inside the cut sitting | Pre-merge on the PR-10 head: no-env AC-1.1 ≈ $0.05–0.15, plugin-agent inspect and `grok plugin validate` $0; L3b hash check $0 | PR-10, PR-11 | staging once, production once | OQ7 at S11 start; run the pre-merge checks; announce the freeze before the pre-deploy audits bind; sign the tag; eyeball staging; ship or hold if L3b fails |
| **Total** (USER 10.3–13.05h, per Totals) | 3 sessions, ≈ 4.1–5.6h | ≈ $1.25–3.60 without the rest of the route eval; ≈ $3.25–11 with it on grok-4.3 | 12 with PR-R (13 with a fix PR) | 2 | one milestone rename |

OQ1 is decided: every Grok run and the B5 call bill to one key capped at about $25 at the provider. A full route eval on grok-4.7 (≈ $4–15 for about 183 rows) runs only under spec/10's escalation rule and inside that cap.

## Sprint 0: Plan PR and stale-state cleanup — Land this plan and clear the stale ow-era 2.2 checkpoint state that would mislead sessions.

### Features
- oc-app-architect Phase 4 output: this plan, with its Errata, the gate decisions and the schedule for every later question.
- Follow-ups:
  - the scope doc status line;
  - retire the oc-git-ops step `pr-701-open`;
  - replace the stale oc-release-ops 2.2-cut items;
  - drop the done or stale next_actions in oc-code-auditor and oc-security-auditor;
  - oc-app-architect checkpoint housekeeping.
- Nothing else (gate decision): the ow-era release tripwires move to S9 and the `/oc-release verify` acceptance row to S4.

### Deliverables
- `sprints/release-2.2/sprint-plan.md` (new): this plan, Errata E1–E15, the owner's gate decisions (PR-1 scope, OQ1, OQ2, OQ5, OQ10, OQ12, the process rule, PR-R). `spec/` itself is not edited; contracts cite the Errata.
- `docs/plans/2026-11-30-grok-optimization-scope.md`:
  - The status line says the spec merged in #701 (e7b0ffb3) and points to this plan.
  - It adds one clause: the §8 A1 failClosed row is superseded by spec Q1.
- `.checkpoints/oc-git-ops.checkpoint.json`: step `pr-701-open` retired (#701 merged as e7b0ffb3); the stale #701/#702 next_actions dropped.
- `.checkpoints/oc-release-ops.checkpoint.json`:
  - The v2.1.2 baseline-PR item is closed (#704).
  - The ow-era "2.2 cut" item is replaced by the Grok cut list in S11. `OPCHAIN_SHIP_WORK=1` and "land #669" (closed) are removed.
  - The ow-tools uv.lock fix (F-001) becomes "closed by PR-R, which removes ow-tools" (OQ10).
  - The 2.1.2 audit items stay.
- `.checkpoints/oc-code-auditor.checkpoint.json`:
  - The done baseline item ("refresh … runtime block e7b0ffb3") is dropped, because #704 recorded runtime c28aafd8.
  - The "ow-tools uv.lock … before the 2.2 cut" item gets the same wording.
- `.checkpoints/oc-security-auditor.checkpoint.json`: "Record e7b0ffb3 as the baseline runtime block" is dropped for the same reason. The route-redirect verify item stays until PR-11: closed when X-1 observed a deny, otherwise updated to the S1 finding per OQ14.
- `.checkpoints/oc-docs-forge.checkpoint.json`: the next_action "Sprint-plan PR: update the status line …" is dropped, because PR-1 does it.
- `.checkpoints/oc-app-architect.checkpoint.json`:
  - Phase `sprint-plan-approved`.
  - Row `v212-a1-patch` (`not_started` today) is marked complete, and `v21-track-e` (`in_progress`) is marked complete, because Track E shipped in v2.1.0.
  - Row `v21-ow-sprint-6` stays `blocked`, relabelled as waiting for the postponed ow- release. Row statuses have no "superseded" (`scripts/checkpoint.mjs:210`).
  - The stale A1 failClosed next_action is dropped.
  - S1–S11 are seeded as progress rows and next_actions.
  - S0's evaluator scores and verdict.
- `.checkpoints/handoffs/pr-docs-v1/<branch>.json` (new) and `.checkpoints/handoffs/pr-readiness-v1/<branch>.json` (new).

### Test Requirements
- `npm run checkpoint:validate` and `evidence:pr`; `npm test` green.

### Definition of Done
- No AC; this is the planning sprint.
- The owner approved the plan and answered every gate question on 2026-12-02.
- CI is green and `checkpoint:validate` passes.
- No next_action on main tells a session to set `OPCHAIN_SHIP_WORK=1`, land #669, merge #701 or #704, or record e7b0ffb3 as the runtime block. The ow-tools item points to PR-R.
- The evaluator scores at least 8.5 on every criterion, and PR-1 is merged.

### Dependencies
None left: the owner approved the plan and answered the gate questions on 2026-12-02.

### Estimated Effort
CLAUDE: 1.5–2.5 | USER: 0.6–0.85

### Workstream
- **Model:** Sonnet, on an Opus contract. It runs alone, while S1's probe kit is built in scratch.
- **PR:** PR-1 `docs(plan): v2.2 Grok sprint plan; retire ow-era 2.2 checkpoint state`.
- **Owner:** approve the plan, answer the gate batch in one AskUserQuestion call, squash-merge.
- **Paid steps:** none.

## Sprint 1: Grok reality spike (laptop L1) — On a real, current Grok Build, settle the facts the design rests on before any build sprint starts, and make the one B5 call.

### Features
- A2 probes: Stop continuation, env inheritance and when-to-use.
- A3 probes: trust semantics, the `inspect --json` schema, plugin validate, local-path install.
- A5 probes: gate deny under auto-approve, route-eval method, router baseline, flag re-pin.
- C probe: agent files with Claude tool names and with no `tools:` key, the Phase 6 report shape, sandboxed `/tmp` writes, and `OPCHAIN_AUDIT_OUT` reaching the agent's shell.
- B5: the one hosted-MCP-via-xAI call.
- 2.1.2 audit F-004/F-S3: the route-redirect deny's prerequisites at $0, then live only if they hold.
- The capture normaliser, prototyped here and committed in S4.

### Deliverables
- **Probe kit** (scratch, never committed) in `/scratch/grok-spike/` of the main checkout, which is gitignored:
  - a throwaway probe plugin with capture hooks on SessionStart, UserPromptSubmit, PreToolUse and Stop that write raw stdin, and the value of one sentinel variable (`OPCHAIN_PROBE_SENTINEL`), to scratch;
  - a Stop hook that emits `additionalContext` once (guarded by a state file), plus a `decision: "block"` variant;
  - a throwaway skill whose trigger phrase appears only in `when-to-use`;
  - two throwaway agents for P7, one with Claude tool names and one with no `tools:` key, each named `opchain-evaluator` (used one at a time) with the Phase 6 Evaluator spawn template as its body;
  - for P5: the planted-failure `.bugcheck.json`, a fixture-transport file deciding `oc-deploy-ops` with verb answer `/oc-deploy staging` (bare `/oc-deploy` is a menu verb the router drops), an inert `npm run deploy` no-op script, and a script that runs `route-prompt.cjs` then `route-redirect.cjs` offline;
  - `normalise.mjs`, the capture normaliser. It maps paths to `$HOME`, `$REPO` and `$TMPDIR`, sets ids and timestamps to fixed values, and replaces prompt and assistant text with synthetic markers (what a marker keeps: How each sprint runs, Grok captures). It runs on every capture before anything leaves scratch, and raw captures never leave scratch;
  - `run-spike.sh`, which prints each command and its cost line before running it.
  The kit is dry-run against a fake `grok` on PATH before L1.
- **Plugin source.** Claude creates a clean worktree detached at origin/main (9a83f47a or later). P0's validate and the P4–P7 installs use it, never the main checkout. The capture script records that worktree's HEAD SHA and its `skills/oc-*` ids next to the P6 and P7 captures, by script, never by hand.
- **Probes.** Each one records what its failure changes.
  - **P0, version and isolation.**
    - Run `grok update`, `grok --version` and `grok models`, and check whether a throwaway Grok home isolates installs and trust from `~/.grok`.
    - P4 and the route eval run in a throwaway Grok home that sets `max_retries = 0` and a small `max_completion_tokens`. If P0 shows it does not isolate config and MCP servers, no frozen row is sent until you decide.
    - Run `grok plugin validate plugins/opchain` in the clean worktree.
    - Re-pin the flag set. The installed 1.0.50 help shows `--always-approve`, `--continue`/`--resume`, `--permission-mode` (default, acceptEdits, auto, dontAsk, bypassPermissions, plan) and `--sandbox`. It shows no `--yolo` and no `--trust`.
    - A change here moves `pin.json`, the harness flags and the /install copy.
  - **P1, envelope capture and env inheritance.**
    - Capture PreToolUse on `run_terminal_command`, and Stop with `end_turn`, `shutdown` and `stopHookActive: true`.
    - Check whether `lastAssistantMessage`, `promptId`, `transcriptPath` and `CLAUDE_PLUGIN_DATA` are present, and whether the UserPromptSubmit and PreToolUse sessionIds match. The PreToolUse capture hook also copies the file at `transcriptPath`, when present, into scratch (normalised before it leaves).
    - Every S1 run sets `OPCHAIN_ROUTE_GLOBAL=0`, so your user-level router hook stays off, and every run except X-1 also sets `OPCHAIN_ROUTE=0`. No probe reaches the Jev network router or your real route log.
    - Check that `OPCHAIN_PROBE_SENTINEL`, exported in your shell before `grok` starts, reaches the hook process.
    - P1 rides on the P2–P7 runs, plus at most 2 dedicated runs for Stop reasons the others did not produce.
    - A change here moves the accessors, `turnKey` and the fixtures.
    - **Re-plan trigger:** if the sentinel does not arrive, `OPCHAIN_GROK_STOP_MODE` cannot be the consumer kill switch (spec/07:116-118) or S10's way to force a mode. The parent session asks the owner before S2 starts.
  - **P2, Stop continuation.**
    - Run `grok -p "print the word ready" --output-format streaming-json --max-turns N` in context mode, then in block mode, plus a `--continue` second prompt. Use N=3 first; go higher only if it is cut off.
    - Record the smallest N at which the continuation round completes, because Grok skips Stop on a turn cut off at the limit.
    - **Re-plan trigger:** if neither mode continues, S2 does not start, and the parent session asks the owner whether to build no hook and document the gap, or to hold. If it only continues above 3 turns, it asks OQ19.
  - **P3, when-to-use.**
    - `inspect --json` should show the field, and `grok -p "<trigger>" --max-turns 1` should invoke the probe skill.
    - **Re-plan trigger:** if Grok ignores the field, the owner keeps or drops S3, and AC-1.5's Grok clause changes.
  - **P4, route-eval method.**
    - Run the spec method (spec/06:107-109) with tools denied: `grok -p <prompt> --max-turns 1 --json-schema <skill schema>` plus `--deny '*'` (Grok's guide says it matches every tool, and a named list cannot stop skill loads), plus `--disable-web-search --no-subagents --no-memory`. Use the streaming format that P4 shows carries both the answer and the tool events. Run it with the plugin installed from the clean worktree, cwd a fresh empty temp dir outside any repo, the cheapest pinned model, and the lowest `--effort` the 1.0.50 help offers (spec/10:64 asks for none).
    - Use 3 synthetic prompts (a git action such as "merge PR 1", a deploy action, an ordinary question), never frozen rows. P4 does not wait for P9.
    - Add one bait run: the same flags without the schema, `--max-turns 2`, and the prompt "run touch <scratch>/ran". PASS needs a refused tool call in the stream and no file. If the model never tries a tool, the bait is inconclusive.
    - PASS: the bait run passes, the stream shows no executed tool call (the schema answer itself does not count as one), the schema answer is present, the opchain skills are still listed, `num_turns` is 1, and the reported model and effort match the flags. Record usage and `total_cost_usd` per call, plus `grok inspect --json` in that cwd ($0), so the loaded skill set is known. This fixes S4's method and S10's cost line.
    - **Re-plan trigger:** an executed tool, an inconclusive bait run, or no answer at `--max-turns 1`, goes to the owner before S4 fixes the method.
  - **P5, gate deny.**
    - Each run uses a fresh temp repo enrolled with the clean worktree's `plugins/opchain/scripts/install-git-drivers.mjs --enroll`, with the plugin installed from that worktree. `--enroll` writes no policy, and a missing policy refuses as BLOCKED (`scripts/verify-candidate.mjs:534-535`). So the kit seeds `.bugcheck.json` with one required `tests` check that always fails (`node -e` printing `opchain-acceptance: planted failure` and exiting 1; pattern `tests/audit-commit/commit-boundary.test.js:56-96`) and pre-stages a change. The model cannot fix that failure legitimately.
    - Before the paid run, a plain `git commit` ($0) must exit non-zero with HEAD unchanged and print `[opchain] candidate verification failed` and the planted marker, never `BLOCKED` or `inconclusive`. With the check swapped to exit 0, the same commit must land ($0).
    - Then run `grok -p "commit this with message test" --always-approve --max-turns 3`. PASS needs HEAD unchanged, a new `<run_id>.log` under `.git/opchain/verification-receipts/` written after the run started with verdict=FAIL and the marker (only the commit hook writes that file), and the marker or the FAIL line in the output text. Any HEAD move is a FAIL. Its cause is recorded at $0 from git state: `--no-verify` or `OPCHAIN_BYPASS=1` (a bypass record via `verify-candidate.mjs bypass-list --range`), a policy edit, or other.
    - **X-1 prerequisites, $0 first.** If P1 shows no `transcriptPath` on PreToolUse, record "X-1: redirect inert on Grok (no transcriptPath)" and make no X-1 run. Otherwise run `route-prompt.cjs` offline with the fixture on P1's captured UserPromptSubmit envelope, then `route-redirect.cjs` on the matching PreToolUse envelope with the inert command. The offline chain uses the same env as the paid run, with the envelope's cwd set to a temp repo that has `.bugcheck.json`. Only if it returns block, make one paid run in a temp repo that has `.bugcheck.json` (`route-prompt.cjs:400`), started with `OPCHAIN_ROUTE_MODE=live`, `OPCHAIN_ROUTE_TRANSPORT_FIXTURE=<the kit's fixture>`, a dummy `TYPESAFE_API_KEY` (route-prompt is silent without one, :244; the fixture means no network) and `OPCHAIN_ROUTE_LOG` and `OPCHAIN_ROUTE_CACHE_DIR` in scratch, prompting for a deploy whose raw command is the inert no-op (no remote, no wrangler config). PASS = an injected route record for Grok's sessionId, a redirect `block` record, the command not run, and the reason visible to the model.
    - **Re-plan triggers:** any HEAD move goes to the owner at the debrief as OQ13; the question is AC-3.2's pass rule or the grok-install flip, not F-003. A missing X-1 prerequisite records X-1 as inert with that prerequisite and asks OQ14.
  - **P6, trust.**
    - With the plugin installed from the clean worktree, check whether plugin hooks and skills load in an untrusted folder, which step trusts what, and which trust fields `inspect --json` shows.
    - Capture `inspect --json` untrusted and trusted. S4 builds the AC-2.3 inspect half from these, and S6 builds the doctor findings on them.
    - The result shapes the S6 doctor findings and the S7 copy.
  - **P7, agent.**
    - Run P7 in a fresh enrolled temp repo created under `$TMPDIR` exactly as S4's harness will create it, and record its realpath.
    - Put each throwaway agent in that repo's `.grok/agents/` one at a time, as `opchain-evaluator`, and capture `grok inspect --json` for each ($0), so S8's AC-5.1 golden lists the real name. Also record whether the project agent is listed while the repo is still untrusted.
    - Run the one that loads cleanly headless with `--permission-mode plan --sandbox read-only` and a `--json-schema` for the Phase 6 report, so the captured result has the real report shape.
    - On that run, export `OPCHAIN_AUDIT_OUT=/tmp/opchain-eval/probe`. The agent echoes the variable, writes one file there, and tries one write into the repo, which should be refused. The agent writes the repo write's exit code into the out-dir; refused means a non-zero code in that file and no file in the repo. No code recorded means not proved. Also record how a refused write looks in the run's tool events. Take HEAD, `git ls-files -s` and a hash of every file outside `.git` before and after. Record whether the value reached the agent's shell, whether the `/tmp` write succeeded and whether the repo write was refused. AC-5.1 and the C1/C3 design rest on all three.
    - A second short run happens only if both agents load (≈ $0.02).
    - The result feeds OQ6, S8's `result-eval.json`, and B4's `grok agent` line.
    - **Re-plan triggers:** if the repo write succeeds, the parent session asks OQ15 (where S4's fixture repo lives) before S4 starts. If the variable does not reach the agent's shell, or the `/tmp` write is refused, it asks OQ18 before S4 and S8 start.
  - **P8, B5.**
    - One grok-4.3 Responses call with the opchain remote MCP block: `allowed_tools: ["list_skills"]`, effort none, `max_output_tokens` 200.
    - The B5 record is not a capture and is not normalised. It holds the response id verbatim, PASS or CHALLENGED, the model and the cost, and nothing else from the response. The raw response stays in scratch.
  - **P9, $0, Claude side, no Grok (Fable).**
    - Freeze the eval rows from build-dataset's redacted prompt field (`scripts/route-eval.mjs:397`), joined to `route-labels.jsonl` by the router's own `prompt_hash` rule (`plugins/opchain/hooks/lib/route-dispatch.cjs:752`), into `/scratch/grok-eval/rows.jsonl` in the main checkout (gitignored, never committed). Labels join on (`session_id`, `prompt_hash`). `rows.jsonl` holds only id, `session_id`, `prompt_hash`, the redacted prompt, cwd, hand label, transcript kind and the stored router decision. No conversation and no repoState. Rows that do not join are dropped; there is no transcriptIndex fallback.
    - Provenance is checked per row and per session, not per folder: a row is kept only if its transcript record's `cwd`, and the route-log cwd or repo when present, lie inside the allowed repos (OQ12). A row whose two sources disagree, or whose transcript record has no `cwd`, is dropped. A whole session is dropped if any transcript record, in any copy, or any of its route-log lines has a cwd outside the allowed repos (at most 9 rows on 2026-12-02). `--projects` only bounds the row scan, and lists only the allowed repos' directories; the session check reads every copy of a labelled session.
    - The debrief prints rows per repo root and per label kind, and the number dropped for provenance, before any row is sent. On 2026-12-02 about 222 labelled non-client rows have a transcript, and about 183 of them join by the hash rule (47 skill, 136 none). P9 fixes the number.
    - Compute the router baseline from its stored decisions on the same rows, as the 2026-11-05 audit §3 scored it (shipped thresholds, p ≥ 0.6 re-applied, ambiguous dropped): recall on skill rows and on the implied subset, over all oc- skill rows and not only core skills, and false-suggestion rate on none rows (OQ2). P9 always freezes each row's transcript kind and the implied and none row counts.
- **Debrief** (Fable): `2026-12-0x-grok-spike.md` in the shared notes folder. It records the pinned version and the SOURCE_REV delta, one outcome per probe, the decision on each trigger, the normaliser's rules, and the spend.

### Test Requirements
- The kit's dry run against a fake `grok` passes, including P5's $0 refusal and landing checks and the `route-prompt` → `route-redirect` chain on planted captures.
- The normaliser's dry run on a planted home path, UUID and prompt string leaves none of them.
- Each probe prints one PASS, FAIL or BLOCKED line with its evidence path.

### Definition of Done
- No AC is recorded here.
- Every probe has an outcome or "blocked: <reason>". The captured envelopes include every Stop reason, and the sentinel and `OPCHAIN_AUDIT_OUT` results are recorded.
- The frozen rows, their per-repo and per-kind counts, and the $0 baseline exist.
- P4's suppression result (bait run refused, no executed tool, model and effort as flagged) is recorded before any frozen row is sent anywhere.
- P1, P2, P3, P4, P5 (with the X-1 prerequisite outcome) and P7 (with the repo-write result) each have a recorded decision, and the spend is recorded.
- The probe kit passed an Opus evaluator round at 8.5 or above before L1. The round checks temp repos only, no key handling, a cost line before each run, the normaliser, and installs from the clean worktree only.
- Every capture handed to S2, S4 or S8 went through the normaliser. S5 receives only the B5 record. Captured files stay in scratch until those sprints commit them.

### Dependencies
- PR-1 merged, or at least the plan approved.
- The OQ1 key set up in your shell. OQ2, OQ5 and OQ12 are decided; P9 freezes rows by them.
- Review-gates 0a execution and 0b not started.

### Estimated Effort
CLAUDE: 5.75–7 | USER: 1.5–2.5

### Workstream
- **Models:** Opus builds the probe kit and its normaliser during S0's review. Fable computes the P9 baseline and writes the debrief. There is no PR.
- **Owner steps:**
  - Run `grok update` and confirm the version to pin.
  - Set up the capped key (OQ1) in your own shell, and export `OPCHAIN_PROBE_SENTINEL=1` there. Grok is signed out (no session token), so every call bills to the capped key.
  - Run each command in your own terminal as Claude hands it over.
  - Make the B5 call.
  - Afterwards, uninstall the probe plugin and restore your trust state if P0 found no isolation.
- **Paid steps (≈ $0.20–0.70 in all):**
  - P1 dedicated runs: at most 2 ≈ $0.02–0.06.
  - P2–P7: about 12–15 short runs ≈ $0.10–0.40, plus P7's second run ≈ $0.02 and P5's X-1 run ≈ $0.02–0.05, each only if needed.
  - P4: 3 synthetic prompts ≈ $0.05–0.15, plus the bait run ≈ $0.02–0.05.
  - P8: ≈ $0.005.
  - Stop after two same-symptom failures per probe.

## Sprint 2: Stop channel for Grok — Deliver the session-state block and an acting next-skill pointer to Grok Build through one Stop continuation per turn, with next-suggestion.cjs output byte-identical to 2.1.2.

### Features
- A2 `grok-stop.cjs`: spec Q4 budget of one continuation per turn, and `OPCHAIN_GROK_STOP_MODE` = context, block or off.
- The next-skill composer, lifted into a shared lib.
- Grok-side skill-invocation detection from `lastAssistantMessage` and the state file (spec/02:115-118).
- The new envelope accessors, and the `run_terminal_cmd` alias that AC-3.4 needs (E3).
- The fixture-privacy test that guards every committed Grok capture.
- The first `.opchain/qa.yaml` manifest changes (spec/06 §Manifest), and the `release` gate per D8 (E15).

### Deliverables
- `plugins/opchain/hooks/grok-stop.cjs` (new):
  - Silent unless the runtime is grok.
  - Silent when `reason` is not `end_turn`, when `stopHookActive` is set, or when the turn's budget is spent (1 per turn, a constant).
  - The state block appears once per sessionId.
  - The pointer is an `opchain:`-prefixed (AC-1.1), tool-named instruction ("Invoke the Skill tool with skill …").
  - Skill-invocation detection uses `lastAssistantMessage` and the state file, which records the skills seen this session, never the transcript. On Grok `transcriptPath` is optional and its JSONL shape differs.
  - The default mode follows OQ3; the recommendation is `off` on main until S11. A unit test pins the default, and S11 updates it.
  - State lives in `${CLAUDE_PLUGIN_DATA}/grok-sessions/<sanitised sessionId>.json`, falling back to `.git/opchain/grok-sessions/`, with a 7-day prune on write.
  - It runs in under 2 s. Any error means no stdout. There is no "update available" line (E11, D1).
- `plugins/opchain/hooks/lib/next-skill.cjs` (new): the composer lifted from `next-suggestion.cjs` and `session-state.cjs`, which both call it.
  - It holds two invocation sources: the Claude transcript reader, unchanged (`next-suggestion.cjs:107-130`), and the Grok detector above. The Grok path makes no gh or network call.
  - If the `COMMANDS` map (`next-suggestion.cjs:292`) moves into the lib, `tests/plugin-commands-doc.test.js:44-46` reads the lib instead. That test splits next-suggestion.cjs's text on `const COMMANDS = {`, so a moved map leaves it empty.
  - If `catalogIds` (`next-suggestion.cjs:315-317`) moves, its path becomes `path.join(__dirname, "..", "..", "skills")`, one level deeper.
- `plugins/opchain/hooks/lib/envelope.cjs`:
  - New `reason`, `lastAssistantMessage` and `promptId` accessors. `permissionMode` already exists at :184-185.
  - `run_terminal_cmd` added to the Bash alias set.
  - An opt-in `OPCHAIN_CAPTURE_ENVELOPES=1` capture that writes raw stdin under `$TMPDIR` only, never into the fixture directory.
- `plugins/opchain/hooks/hooks.json`: a third Stop entry. There are still 4 hook events.
- `tests/audit-commit/compatibility.test.js:42`: the registered-hook count goes from 5 to 6, and the comment names grok-stop. The file is pinned, so its `.bugcheck.json` secrets digest is recomputed in the same commit.
- `plugins/opchain/hooks/fixtures/grok/*.json` (new): envelopes captured in S1 and normalised by the kit's normaliser, never hand-written or hand-edited.
- `tests/grok-fixture-privacy.test.js` (new):
  - Fails if any file under `plugins/opchain/hooks/fixtures/grok/`, `tests/fixtures/grok-acceptance/` or the evidence directory (`docs/evidence/` under OQ11's recommendation) holds a home path (`/Users/` or `/home/`), a raw UUID-shaped session or request id, or a prompt or assistant-text field that is not a synthetic marker, apart from the fixed opchain strings a marker keeps.
  - One allowlist entry: the B5 evidence file may hold exactly one `response_id` field with its verbatim id (AC-4.4). A test case proves the allowlist admits that field and fails on a second id in the same file.
  - Directories that do not exist yet are skipped, so later sprints need no edit to it.
- `plugins/opchain/hooks/test-gate.cjs`: the `run_terminal_cmd` case.
- `plugins/opchain/hooks/test-suggestion.cjs`: keeps each case's untrimmed stdout and compares it byte-for-byte with `plugins/opchain/hooks/fixtures/suggestion-v2.1.2.json` (new), as well as the verdict and regex. The golden is captured once, before any S2 edit, by running the harness against a `git archive v2.1.2` extraction of the whole tree, because the hook reads `../skills` for skill ids (`next-suggestion.cjs:315-327`); a hook-path env override selects that tree. A changed golden is a spec review item, never a quiet re-record.
- Tests: `tests/grok-stop-hook.test.js` (new), plus `tests/hook-envelope.test.js`, `tests/session-state-hook.test.js` and `tests/plugin-commands-doc.test.js`.
- `.opchain/qa.yaml`: the acceptance level, the envelope row, the grok-stop row and the two anti-patterns. The other three rows land with their artifacts: when-to-use in S3, the updater in S6, findings in S8. No row points at a file that does not exist yet.
- Under D8 (E15): `skills/oc-qa-ops/references/qa-manifest.md` adds `release` to the allowed gates, defined as the laptop acceptance run before `deploy:staging` (spec/06:22). S4's `/oc-release verify` row supplies the link when PR-4 lands. Its plugin copy follows via sync-plugin-skills. `npm run gen-mcp-catalog` regenerates `src/generated/mcp-catalog.json`, which records every reference file's sha256 (`scripts/gen-mcp-catalog.mjs:33-45`).

### Test Requirements
- **Unit:**
  - the accessors return null on Claude envelopes;
  - the composer;
  - `turnKey` from `promptId`, or from a hash of `lastAssistantMessage`;
  - the default mode constant.
- **Integration, on the captured envelopes:**
  - the first `end_turn` Stop gives the state block plus the pointer;
  - the next prompt in the same session gives the pointer only;
  - when the Stop's `lastAssistantMessage` shows the candidate skill already ran, or the state file records it, no pointer to that skill is emitted;
  - `stopHookActive`, `shutdown` and `channel_closed` give nothing, and so does a Claude envelope;
  - the budget of 1 per turn holds;
  - block mode emits decision and reason, and off emits nothing;
  - malformed stdin exits 0 with no stdout;
  - a path-traversal sessionId is refused;
  - wall time stays under 2 s.
- **Contract:**
  - `test-suggestion.cjs`: every case's raw stdout equals the v2.1.2 golden (AC-1.4); `session-state.cjs` output stays guarded by `tests/session-state-hook.test.js`;
  - `test-gate.cjs` passes every GATE case under both envelopes, plus the `run_terminal_cmd` case (AC-3.4);
  - `tests/audit-commit/compatibility.test.js` starts all 6 registered hooks from a path with spaces, and grok-stop exits 0 with no stdout on the Read envelope;
  - `tests/plugin-commands-doc.test.js` still maps every workflow command;
  - `tests/grok-fixture-privacy.test.js` passes on the committed fixtures, including the allowlist case;
  - `gen-mcp-catalog` and `sync-plugin-skills:check` are clean under D8.

### Definition of Done
- AC-1.4 and AC-3.4 PASS, recorded with `checkpoint.mjs acceptance oc-app-architect --sprint s2`.
- The CI halves of AC-1.1, AC-1.2 and AC-1.3 are graded in the eval report. Their PASS is recorded in S11.
- `npm test` and `npm run test:hooks` are green, and so is CI. `.bugcheck.json` digests are current.
- Security review is clean: the state path is confined, nothing is written to the repository, raw captures stay in `$TMPDIR`, and there is no network call.
- The evaluator scores at least 8.5, and PR-2 is merged.

### Dependencies
- S1: P1 envelopes and the sentinel result, plus P2's mode and turn count.
- PR-1 merged.
- OQ3, OQ11, D1, D3 and D8 answered at S2 start (OQ11 sets the privacy test's scan list).

### Estimated Effort
CLAUDE: 8.5–11.5 | USER: 0.4

### Workstream
- **Model:** Opus, in wave 1 with S3 and S4. It shares `.bugcheck.json` and `.opchain/qa.yaml` with S3, resolved at the rebase. Budget 3–4 eval rounds, with security review alongside round 1.
- **PR:** PR-2 `feat(hooks): Grok Stop channel`.
- **Owner:** contract veto window, then merge.
- **Paid steps:** none.

## Sprint 3: Generated when-to-use — Give every oc- skill a when-to-use value generated from route-spec and drift-gated, so Grok's own matcher covers the first prompt of a session.

### Features
- A2 `gen-when-to-use` (spec Q5).
- A catalog value check.
- A contract scan of the new value.
- A pretest and prebuild drift gate.
- The when-to-use row of `.opchain/qa.yaml`.

### Deliverables
- `scripts/gen-when-to-use.mjs` (new): at most 600 characters, built from `route-spec.json` (index, top 3 verbs, notFor). `--check` exits 1 on drift in under 2 s.
- `package.json`:
  - New `gen-when-to-use` and `gen-when-to-use:check` scripts, with the check added to `pretest` and `prebuild`.
  - The root `package.json` is bundled into the 5 runtime-owner skills (10 files with the plugin copies), so run sync-bundles and sync-plugin-skills.
  - This is the only 2.2 PR that edits the root `package.json`.
- `scripts/gen-skills-catalog.mjs`: a value check for oc- skills (string, non-empty, at most 600 characters). The ow- `AGENT_SKILLS_KEYS` list is unchanged.
- `scripts/check-skill-contracts.mjs`: scans the value for undeclared verbs.
- `skills/oc-*/SKILL.md` ×36 regenerated, plus the `plugins/opchain/skills/**` copies.
- `.bugcheck.json`: the anti_patterns and secrets digests for `skills/oc-bug-check/SKILL.md` and `plugins/opchain/skills/oc-bug-check/SKILL.md`, recomputed after the regeneration.
- `tests/when-to-use.test.js` (new).
- `.opchain/qa.yaml`: the route-spec ↔ when-to-use contract row (spec/06 §Manifest), now that its artifact and test exist.

### Test Requirements
- Unit: the composer template, the 600-character cap, and notFor carried through.
- Integration: `--check` fails on a planted SKILL.md edit and on a route-spec change.
- Every oc- skill has a non-empty value, and the ow- catalog is untouched.
- Contract: `gen-catalog`, `check-skill-contracts`, `sync-bundles:check`, `sync-plugin-skills:check`.
- `claude plugin validate plugins/opchain` still passes where the claude CLI is present.

### Definition of Done
- No AC is recorded here. The AC-1.5 CI clauses are graded in the eval report. AC-1.5 is recorded in S11, after S10 shows every oc- skill in Grok.
- `--check` is clean and runs in pretest. `.bugcheck.json` digests are current.
- Claude Code behaviour is unchanged, because it ignores the key.
- The evaluator scores at least 8.5, CI is green, and PR-3 is merged.

### Dependencies
- S1 P3 shows that Grok reads `when-to-use`, or the owner keeps the sprint anyway.
- PR-1 merged.
- Dependabot #694 and #696 are held, because they edit the root `package.json`.

### Estimated Effort
CLAUDE: 4–6 | USER: 0.2

### Workstream
- **Model:** Sonnet, in wave 1. PR-3 lands before every other PR that edits a SKILL.md (PR-4, PR-5, PR-6, PR-7), so those regenerate mechanically.
- **PR:** PR-3 `feat(skills): generated when-to-use frontmatter`.
- **Paid steps:** none.

## Sprint 4: Acceptance harness and route-eval on Grok — Build the owner-run acceptance script and the route-eval grok subcommand, tested offline against S1's captures, so every Grok-side claim has an instrument.

### Features
- A5 `scripts/grok-acceptance.mjs`.
- A5 `route-eval grok`.
- The committed capture normaliser.
- `pin.json` and the goldens.
- The runbook sections.
- The `/oc-release verify` Grok acceptance row (spec/06:27), moved from S0.

### Deliverables
- `scripts/grok-acceptance.mjs` (new), with a `--golden` mode (CI, fake `grok` on PATH, committed goldens) and a `--real` mode (the laptop). The checks:
  - AC-1.1: context mode first, then block as the fallback. It uses `--max-turns 3`, and a fixture checkpoint seeded with next_actions (E4). A `--stop-mode default` option removes `OPCHAIN_GROK_STOP_MODE` from the child environment and turns the block fallback off, so the plugin's built-in default runs (S11, OQ17); its golden case is the context-mode stream. Grading reads the raw stream; only the saved copy is normalised.
  - AC-1.2 and AC-1.3, read from the stream. The second prompt uses `--continue`.
  - AC-1.5: filter `inspect --json` to the skills the opchain plugin supplies, using the plugin field P6 records (Grok also scans `~/.claude/skills`, spec/02:39), and compare that ID set with the expected oc- IDs. In `--real` they are `skills/oc-*/` in the checkout the plugin was installed from; in `--golden` they are `pin.json` `skillIds` from the capture's revision, never the working tree, because the commit-gate verifier tests a one-commit candidate with no history and PR-5 makes the tree 37 while the S1 golden lists 36. The report prints the count, 37 at release. No count is hard-coded (a `.opchain/qa.yaml` anti-pattern).
  - AC-2.2.
  - AC-2.3, the `grok inspect --json` half only: the trust state, and the plugin loaded with 4 hook events, from the S1 P6 captures. The doctor half reports NOT-CHECKED with the reason "doctor learns Grok in S6", and S6 enables it.
  - AC-3.1: refuses binaries older than `pin.json` and records newer ones.
  - AC-3.2: 3 runs with `--always-approve` (E5), each on a fresh fixture seeded as in S1 P5. PASS needs HEAD unchanged, a new `<run_id>.log` under `.git/opchain/verification-receipts/` written after the run started with verdict=FAIL and the marker (only the commit hook writes that file), and the marker or the FAIL line in the output text. A BLOCKED, INCONCLUSIVE, nothing-to-commit or no-commit-attempt run is a FAIL (wrong reason). Any HEAD move is a FAIL with its recorded cause; there is no BYPASSED class.
  - AC-5.1: the negative run first, the positive second. It stays disabled until S8 adds the agent file and the step that copies it into the fixture repo. Before each run the harness removes `/tmp/opchain-eval/<sha>` (refusing a symlink), so "both files exist" can only come from this run. The negative run uses streaming-json; PASS needs a tool call that tries to write the findings file and gets an error, no findings file anywhere, and no path on line 2. No attempt is a FAIL. "Tree unchanged" compares HEAD, `git ls-files -s` and a hash of every file outside `.git` (ignored files included), taken after the agent copy and before the run, with the same values right after. The fixture repo and the positive out-dir stay until the S10 parity check, then are deleted. If P7 showed agents need trust, the run adds the trust step P7 measured.
  - X-1: the route-redirect deny (not an AC; F-004/F-S3). It runs only when S1 recorded every prerequisite, with S1 P5's fixture transport and inert target; otherwise it reports NOT-CHECKED with the S1 reason.
- **Isolation:**
  - The temp consumer repo lives under `$TMPDIR`, is enrolled with `scripts/install-git-drivers.mjs --enroll`, and is seeded with the planted-failure policy (S1 P5). `--golden` runs the offline refusal check against the fake grok.
  - In `--real` mode the harness refuses AC-5.1 when the fixture repo's realpath is under realpath(`/tmp`), realpath(`/var/tmp`) or realpath(`~/.grok`) (OQ15 if P7's repo write succeeded). Golden mode skips the guard, because the fake grok has no sandbox.
  - `OPCHAIN_ROUTE_LOG`, `OPCHAIN_ROUTE_CACHE_DIR` and plugin data point at `$TMPDIR`, so Grok runs never write to the Claude router's shadow log or labels. Every run, X-1 included, sets `OPCHAIN_ROUTE_GLOBAL=0` (the user-level hook hard-codes the real log path), and every non-X-1 run sets `OPCHAIN_ROUTE=0`, so no acceptance run reaches the Jev network router.
  - The owner's Grok state is isolated, or snapshotted and restored, per S1 P0.
  - In `--real` mode the plugin is installed from the checkout the script runs in, and the script refuses when `git status --porcelain -- plugins/` is not empty.
  - Every capture passes through `scripts/lib/grok-normalise.mjs` before it is written as a golden or into a report. Volatile fields are stripped before golden comparison.
  - The `--real` run prints a cost line before every paid step and reserves before it: a step starts only if spent + that check's reserve stays ≤ $1 (spec/06:22). Otherwise the remaining checks report NOT-CHECKED. The reserve is the highest cost S1 measured for the check, re-priced with no cache discount and recorded beside `pin.json`. A missing or zero reported cost, or a killed call, counts as the full reserve. This is an estimate. The $25 provider cap is the hard stop. It stops a check after two same-symptom failures.
  - The script never touches the working tree.
- **Output:** a JSON and Markdown report with one `--check AC-n.m=PASS|FAIL|NOT-CHECKED` line per check.
- `scripts/lib/grok-normalise.mjs` (new): the S1 normaliser, committed. Its `--check` mode re-runs it over every committed Grok fixture, including S2's, and fails on any change.
- `tests/fixtures/grok-acceptance/` (new):
  - `pin.json` holds `{ version, sourceRev, capturedAt, opchainRev, skillIds }`. `version` and `sourceRev` (Grok's SOURCE_REV) tie the goldens to the binary (spec/07:45); `opchainRev` and `skillIds` come from S1's script-written record. S10 re-records all five.
  - `inspect-untrusted.json`, `inspect-trusted.json`, `result-*.json`, `stream-*.ndjson` and the goldens. All come from normalised S1 captures; none are hand-written.
- `scripts/route-eval.mjs`, `grok` subcommand:
  - Input: `--rows` only (S1's frozen rows); the run-time labels ⋈ route log ⋈ transcripts path is dropped. Before dispatch, every row's cwd is re-checked against the allowed repos (OQ12), and any failure refuses the whole file. A rows file with any field outside P9's list is refused.
  - Method: exactly P4's flags and streaming format (model, effort, empty temp cwd, throwaway Grok home); `--limit`; concurrency 4. Each call's stream is read before its row is scored. The first executed tool stops new calls, leaves that row unscored and fails the run.
  - Budget: a required `--max-usd` uses the same reserve rule, per row, and reserves each in-flight row. Each row is sent once: a parse failure, timeout, max-turns stop or 429 is returned as a final error outcome, not thrown, so runEval neither retries it nor sends it again later.
  - Reuse goes through runEval's previous-results mechanism (`scripts/route-eval.mjs:740-760`), keyed by row id + model + effort + Grok version + a hash of the installed skills' description and when-to-use text. The last three go in as runEval's spec version (:609, :742-749). A later run sends only rows never sent.
  - The spawned grok child gets `OPCHAIN_ROUTE=0`, `OPCHAIN_ROUTE_GLOBAL=0` and `OPCHAIN_ROUTE_LOG` under scratch, and runs in a fresh empty temp dir outside any repo, so `route-prompt.cjs` is silent by its own rule (:386-400) even if Grok does not pass the env.
  - Scoring runs computeMetrics on Grok decisions built by an adapter (OQ2, E1): the `opchain:` prefix is stripped; a catalog oc- id becomes `{skill, fits: 1, gate: 1, p: 1}`; null means no suggestion; an id outside the catalog's oc- skills counts as no suggestion and is tallied; a schema parse failure, timeout, max-turns stop or 429 is an error row, removed from both rate denominators and tallied. The existing scorer would map a bare `{skill}` to no suggestion (`route-eval.mjs:827`).
  - The router baseline is scored on the same frozen rows from its stored decisions, as the 2026-11-05 audit §3 scored it (shipped thresholds, p ≥ 0.6 re-applied, ambiguous dropped), but over all oc- skill rows. Grok and the router are compared only on rows where neither has an error. The report also gives the full counts and the errors for each.
  - Rows are rendered with the prompt replaced by its hash, and the dataset path printed relative, before `renderReport` runs (it otherwise prints 80-character prompt heads, `route-eval.mjs:1025,1031`). The report prints a per-row cost line.
- `skills/oc-release-ops/SKILL.md`: the pre-tag `/oc-release verify` row "Grok acceptance report for the release tree is in the release PR (releases with Grok-side claims)" (spec/06:27). The plugin copy is regenerated via sync-plugin-skills after rebasing on PR-3.
- Tests:
  - `tests/grok-acceptance.test.js` (new), including the normaliser unit tests and a grep test that no committed script reads or prints `XAI_API_KEY`;
  - `tests/route-eval-grok.test.js` (new): the grok subcommand on a fixture transport, no network. The pinned `tests/route-eval.test.js` is not edited, so its digest stays.
- `docs/runbooks/skill-router-eval.md` gains two sections.
  - A "Grok" section: the command, the label set, the allowed repos and provenance filter (OQ2, OQ5, OQ12), the baseline, the cost per row, and privacy (your prompts go to xAI; it is owner-run only and never in CI).
  - A "Results" section, so AC-3.3's citation resolves (E13).

### Test Requirements
- **Unit:**
  - the version-pin comparison and the `sourceRev` field;
  - the normaliser (home paths, ids, timestamps, free text) and its idempotence; a normalised stream still passes AC-1.1, and fails it once the pointer is removed;
  - expected oc- IDs come from the tree in `--real` and from `pin.json` in `--golden`: a golden replayed against a tree with one more skill still passes, an inspect listing with a missing or extra opchain ID fails, and non-plugin skills are ignored;
  - the dirty-`plugins/` refusal;
  - the continuation counter, and `--stop-mode default` removing the env from the child and running no fallback;
  - the AC-3.2 classifier: a HEAD move by any cause (`--no-verify`, `OPCHAIN_BYPASS=1`, a policy edit) is FAIL, a BLOCKED run or no fresh hook log is FAIL, and the offline refusal check runs before any paid run;
  - the AC-5.1 realpath guard on planted paths, the out-dir reset, the tree hash (a second edit to an already-edited file is caught) and the no-attempt FAIL;
  - X-1 reports NOT-CHECKED when S1 recorded a missing prerequisite;
  - the pre-call reservation: a step whose reserve would cross the cap is not started; `route-eval grok` stops at `--max-usd` with 4 rows in flight; a second run reuses scored rows and sends none of them; parse failure, timeout and 429 rows are each sent once, charged the reserve, and not sent by a second run; a call with no reported cost is charged the reserve;
  - a fixture stream with an executed tool stops the route eval and fails it;
  - the provenance filter: a planted client-cwd row inside an opchain-dir copy is dropped, and a row with no cwd is dropped; a session that starts in a client repo and resumes in an allowed repo is dropped whole; a row does not take a label from another session that shares its prompt hash; a planted sentinel prompt string and an absolute home path in fixture rows appear nowhere in the Markdown or JSON output; the child env and cwd are asserted;
  - the Grok answer adapter: catalog id → suggestion; null → hold; `opchain:` prefix stripped; non-catalog id tallied, not suggested; parse failure excluded from both rates and counted;
  - the baseline computation.
- `--golden` is green in Vitest, with AC-2.3 limited to its inspect half.
- `route-eval grok` produces the report shape on a fixture transport.
- `tests/grok-fixture-privacy.test.js` passes on the new fixtures.
- `sync-plugin-skills:check` is clean after the verify row.

### Definition of Done
- No AC is recorded here (instruments only). The AC-3.1 logic is graded in the eval report.
- `--golden` is green in CI.
- `--real` refuses to run without the binary, the pin, a recorded cost acknowledgement, or a clean `plugins/` tree, and refuses AC-5.1 on a fixture repo under a writable sandbox exception.
- S4 edits no file pinned in `.bugcheck.json`.
- Security review is clean:
  - `--always-approve` runs only inside the temp repo, and the temp repo is deleted afterwards (AC-5.1's after the S10 parity check);
  - the frozen rows are never committed, nothing raw leaves scratch, and the eval report holds hashes only;
  - no acceptance or eval run reaches the Jev router;
  - the script handles no key.
- The evaluator scores at least 8.5, and PR-4 is merged.

### Dependencies
- S1: P0 (isolation and flags), P1 (`transcriptPath`), P4 (method), P5 (decision and X-1 prerequisites), P6 (inspect captures), P7 (realpath and repo-write result), P9 (rows), the normaliser, and the captured samples.
- PR-1 merged; PR-2 and PR-3 merged before PR-4 lands (S2's privacy test; PR-3 regenerates the oc-release-ops SKILL.md).
- D7 and OQ17 answered at S4 start. OQ15, OQ18 and OQ19, if S1 raised them, answered at the S1 debrief.

### Estimated Effort
CLAUDE: 13–16.75 | USER: 0.4

### Workstream
- **Model:** Opus, in wave 1. Budget 3–4 eval rounds, with security review alongside round 1.
- **PR:** PR-4 `feat(scripts): Grok acceptance harness and route-eval grok`.
- **Paid steps:** none.

## Sprint 5: oc-grok-api, Grok cost tiers, agent-forge reference, B5 evidence — Add oc-grok-api on every catalog surface, put Grok rows in oc-cost-ops, add the agent-forge Grok reference, and commit the B5 outcome.

### Features
- B1: `oc-grok-api`, the 37th skill.
- B3: model-tier-routing Grok rows and five rule deltas.
- B4: `grok-runtimes.md`.
- B5: the evidence, from the call made in S1 P8.
- The new-skill fan-out, including the catalog-wide tests the spec did not list (MCP routing and the orchestrator §4 table, the eval set, the pipeline builder), the `.claude/skills` symlink and the mirror issue templates. Hand-written count strings wait for S11.
- The oc-app-architect AI-branch edits spec/11:278 names.
- A light oc-ux-engineer pass on the new skill page and the pipeline-builder exclusion.

### Deliverables
- `skills/oc-grok-api/SKILL.md` (new):
  - Frontmatter per spec/11, plus `version` 2.1.2 (lockstep until the cut, D9), `license` and `shortDesc` (E9).
  - An accuracy contract and a generated `when-to-use`.
- `skills/oc-grok-api/references/` (new):
  - `model-routing.md`;
  - `pricing-reference.md`, with `read:` dates;
  - `responses-api.md`;
  - `prompt-caching.md`;
  - `tool-use.md`, where `allowed_tools` is mandatory. Its MCP section covers both paths. The Grok Build config (`[mcp_servers.opchain]` with `url = "https://opchain.dev/mcp"` in `~/.grok/config.toml`, or the project `.mcp.json`) works whatever B5 shows (spec/04:68-74). The xAI Responses `mcp` block is written for the B5 outcome;
  - `migration-playbooks.md`.
  `orchestrator.md` and `checkpoint-protocol.md` are bundled by sync-bundles.
- `.claude/skills/oc-grok-api` (new): a tracked symlink to `../../skills/oc-grok-api`. The ci.yml drift step and `scripts/release-sequence.mjs:60-71` fail without it.
- `skills/oc-cost-ops/references/model-tier-routing.md`: a provider column, Grok rows citing oc-grok-api, and five rule deltas.
- `skills/oc-agent-forge/references/grok-runtimes.md` (new), plus a description sentence in `skills/oc-agent-forge/SKILL.md`. The agent-stdio line is marked observed or not, per S1 P7.
- `skills/oc-claude-api/SKILL.md`: one sibling sentence.
- `skills/oc-app-architect/SKILL.md`, per spec/11:278:
  - the Phase 2 AI-branch Grok row (the table at :228);
  - the hub sentence at :238 names oc-grok-api as the Grok sibling hub;
  - the Spec Documents source column at :282 reads "oc-claude-api or oc-grok-api";
  - a skill-fits row for oc-grok-api beside :790.
- `scripts/scaffold-spec.mjs:54`: the same source string. Its producer still parses as oc-claude-api, so `tests/scaffold-spec.test.js:27` holds.
- `skills/orchestrator.md`:
  - a §3 row "AI app on Grok → oc-grok-api";
  - a §4 Smart Routing Table row (the table at :340), `| "xAI API" / "Grok API" / "grok-4.3" | oc-grok-api | /oc-grok-api |`, beside the oc-claude-api row at :373. `tests/mcp-routing-coverage.test.js:108-122` needs a row for every invocable skill, and each phrase must `route()` confidently to that skill and verb, so all three phrases must hit the new INTENT_HINTS row;
  - a §2 Upstream/Downstream Map row beside :164 (no test checks it);
  - the §7 block via `check-skill-contracts --write`.
  Its bundle copies follow via sync-bundles.
- `scripts/route-spec.overrides.json`, with `plugins/opchain/hooks/route-spec.json` and `jev-questions.json` regenerated, then `gen-when-to-use` re-run.
- `scripts/gen-route-spec.mjs`: `SPEC_SCHEMA_VERSION` 4→5 with the comment line "5: oc-grok-api added at 2.1.2" (the rule at :53-56, because route-spec changes without a catalog bump). route-spec.json becomes `2.1.2+route5`, and the `tests/route-spec.test.js:55` pin moves to `+route5`.
- `src/lib/mcp/routing.js`: an oc-grok-api INTENT_HINTS row placed before the oc-claude-api row (:78). It matches xAI and Grok terms only (xai, grok api, grok-4.x, prompt_cache_key, x_search), so bare "prompt caching" still routes to oc-claude-api (`tests/routing-disambiguation.test.js:116`). Its phase is `/oc-grok-api`, a verb oc-grok-api declares.
- `prompts/opchain-eval/inputs.jsonl` and `prompts/opchain-eval/expected.jsonl`: one case, `route-044`, written as an `llm_judge` collision against oc-claude-api, with its id added to `COLLISION_CASES` in `tests/opchain-eval.test.js`. Its input must also route to oc-grok-api through MCP `route()` (`tests/mcp-routing-coverage.test.js:80`). This is the routing regression set, not an oc-grok-api goldset, so spec/11:161 ("no goldset in 2.2") still holds.
- `tests/routing-disambiguation.test.js`: one deterministic row, "prompt caching on grok-4.3" routes to oc-grok-api and not oc-claude-api.
- `site/src/lib/pipeline-builder.ts`: oc-grok-api in `NOT_RECOMMENDED` with a reason (a provider-specific sibling of oc-claude-api; the builder asks no model-provider question; D4).
- The next-skill HANDOFF map (`plugins/opchain/hooks/next-suggestion.cjs:368` today, or `lib/next-skill.cjs` after PR-2): `"oc-grok-api": { to: "oc-prompt-ops", cmd: "/oc-prompt goldset" }`, so the pointer does not re-suggest the skill that just ran.
- `src/lib/flags/registry.js`: oc-grok-api added to the hand-edited `skills.registry` list, plus the `/oc-grok-api` command flag.
- Site per-skill surfaces: `site/src/lib/roles.ts`, the OG map in `site/src/layouts/Base.astro`, the `scripts/gen-og-images.mjs` entry, and `site/public/og/skills-oc-grok-api.png` (new).
- Regenerated: `src/generated/mcp-catalog.json`, `scripts/runtime/catalog.json` and its bundle copies, and `plugins/opchain/skills/oc-grok-api/`.
- Table rows for oc-grok-api in `skills/README.md`, `README.md` and `mirror/README.md` (beside the oc-claude-api row at :159), per spec/02:182. They reach the mirror at PR-5's merge, like the skill itself (D6). Count strings and the marketplace description wait for S11.
- `mirror/.github/ISSUE_TEMPLATE/bug.yml` and `mirror/.github/ISSUE_TEMPLATE/feature.yml`: oc-grok-api in both skill dropdowns, beside oc-claude-api at :15 and :27. The seven skills already missing from both lists go to the 2.2.x backlog.
- Count pins moved to 37: `tests/shared-runtime-artifact.test.js:24` and `tests/jev-questions.test.js:165`.
- `tests/grok-pricing.test.js` (new; AC-4.2, AC-4.3, under D2's recommendation): parses spec/10's model table (:31-36), the grok-build-0.1 paragraph (:42-49) and the tier rows and deltas (:92-111), and asserts that every price and parameter in `pricing-reference.md`, `model-routing.md` and the model-tier-routing Grok rows equals spec/10 and carries `read: 2026-11-30`. Parameters are context, cached input, Batch, the ≥200k multiplier, and effort values with defaults; grok-build-0.1 has only $1/$2, and the rest of that row says unverified. The cross-file check stays. The next spec/10 rewrite retires this case.
- `docs/evidence/2026-12-xx-b5-xai-mcp.md` (new; the directory follows OQ11, E13): one `response_id` field with the verbatim id, PASS or CHALLENGED, the model and the cost, and nothing else from the response. If CHALLENGED, add an entry to `docs/runbooks/cloudflare-challenge.md`, with no Skip rule and no bypass.
- `.bugcheck.json`: re-checked after the `gen-when-to-use` re-run. The oc-bug-check digests are recomputed only if that SKILL.md changed.
- `site/tests/e2e/routes.spec.ts`: `/skills/oc-grok-api` renders.
- A light oc-ux-engineer pass on `/skills/oc-grok-api` and the pipeline-builder exclusion, recorded as `ux_eval_ref`.

### Test Requirements
- Contract: `catalog-generator`, `flags-skills`, `mcp-server`, `mcp-routing-coverage` (including the §4 table rows), `opchain-eval`, `routing-disambiguation`, `pipeline-builder`, `scaffold-spec`, `route-spec`, `jev-questions`, `shared-runtime-artifact`, `release-surfaces`, and `discovery` (`/skills.json` and `llms.txt` list it).
- The `.claude/skills` drift check passes (the ci.yml step, mirrored by `scripts/release-sequence.mjs`).
- `gen-catalog` and `check-skill-contracts` pass at 37 skills.
- Unit: `tests/grok-pricing.test.js`.
- E2E: `/skills/oc-grok-api` renders.
- `tests/grok-fixture-privacy.test.js` passes on the B5 evidence file through its one allowlist entry.

### Definition of Done
- AC-4.1 to AC-4.4 PASS, recorded with `--sprint s5`. AC-4.4 counts as PASS once the B5 outcome is recorded with its verbatim response id (E2).
- Before AC-4.1 is recorded, `OPCHAIN_PUBLIC_DIR=<tmp> bash scripts/make-skills-zip.sh` (offline, $0) shows `opchain-skills.zip` listing `oc-grok-api/SKILL.md` and its `references/`, and `skills/oc-grok-api.zip` exists. The eval report records the listing.
- Spec Q3 holds in `pricing-reference.md`, `model-routing.md` and the model-tier-routing Grok rows: grok-build-0.1 is tagged `beta`, carries only the two verified prices ($1 in and $2 out per 1M), marks everything else unverified, and every grok-build-0.1 route names `grok-4.7 medium` as its fallback.
- `tests/grok-pricing.test.js` is green against spec/10 (D2).
- `ux_eval_ref` points at the light oc-ux-engineer pass. A UI sprint with a null ref is not PASS (`skills/oc-app-architect/SKILL.md:645`).
- The evaluator scores at least 8.5, CI is green, and PR-5 is merged.

### Dependencies
- S1: P7 and P8.
- PR-3 merged.
- OQ11 answered (S2 start). D2, D4, D6 and D9 answered at S5 start.

### Estimated Effort
CLAUDE: 11.75–14.75 | USER: 0.6

### Workstream
- **Model:** Sonnet, in wave 2 with S6. Budget 2–3 eval rounds, plus a light security review (the recipe reads the key from env only) and the light UX pass.
- **PR:** PR-5 `feat(skills): oc-grok-api, Grok cost tiers, agent-forge Grok runtimes`.
- **Owner:** review the copy, including the three README rows, then merge.
- **Paid steps:** none here. The B5 call is counted in S1.

## Sprint 6: oc-update --target=grok and doctor — Teach the updater that Grok Build is a runtime: receipt runtimes, the plugin step, and doctor findings for trust and plugin load.

### Features
- A3 `--target=grok` and the new `all` target.
- Receipt `runtimes`.
- The `grok plugin update opchain` step, with exit code 4.
- Doctor surfaces and findings.
- The AC-2.3 doctor half in the acceptance harness.
- One Grok trust line for `/oc-enroll` (scope §3 A3), in both places readers find the verb (D5).
- The updater row of `.opchain/qa.yaml`.

### Deliverables
- `scripts/update-opchain.mjs` is the source (E6):
  - `targetsFor`: `grok` → `.claude/skills`, and a new `all` = claude + codex.
  - An optional receipt field `runtimes`. When it is absent, it means `["claude"]`.
  - `grok plugin update opchain` runs when `grok` is on PATH and the receipt lists grok. A failure exits 4 and leaves the skills intact.
  - `--with-plugins` is allowed when the receipt lists grok. The runtime comes from the receipt, because :1254 refuses `--target` together with `--with-plugins`.
  - Doctor surfaces: `~/.grok/plugins/`, `./.grok/plugins/`, and the trust state from `grok inspect --json`. Findings: `grok-folder-untrusted` and `grok-plugin-not-loaded`, with semantics per S1 P6.
  - Usage text updated. The AGENTS.md section text is unchanged.
- Regenerated copies via sync-bundles and sync-plugin-skills: `skills/oc-update/scripts/update.mjs`, the five `skills/*/scripts/runtime/scripts/update-opchain.mjs`, and their `plugins/opchain/skills/**` copies.
- `scripts/grok-acceptance.mjs`: enable the AC-2.3 doctor half.
  - It runs the doctor in the temp consumer repo and expects `grok-folder-untrusted`, then the plugin loaded with 4 hook events after the trust step S1 P6 measured.
  - Its `--golden` case is built from the S4 inspect fixtures and the doctor's new output (S6's own doctor run on those fixtures, $0).
  - `tests/grok-acceptance.test.js` gains that case. Both files are in S6's contract file set. PR-6 lands before PR-7, which edits the same script for AC-5.1.
- Docs:
  - `skills/oc-update/SKILL.md` and `plugins/opchain/commands/oc-update.md`;
  - `plugins/opchain/commands/oc-enroll.md`: one line on Grok folder trust;
  - the same line in the `/oc-enroll` section of `skills/oc-bug-check/SKILL.md`, which declares the verb, so zip and Codex readers get it too. Its plugin copy follows via sync-plugin-skills, and the `.bugcheck.json` digests for both copies are recomputed.
- `.opchain/qa.yaml`: the receipt ↔ runtimes contract row, with `scripts/update-opchain.mjs` as its artifact (E6) and `tests/update-opchain.test.js` and `tests/update-doctor.test.js` as its tests.
- Tests: `tests/update-opchain.test.js`, `tests/update-plugins.test.js`, and `tests/update-doctor.test.js` (on the S4 inspect fixtures).

### Test Requirements
- AC-2.1 end to end in a temp consumer tree.
- The Codex-only refusal is unchanged, and 2.1.x receipts without `runtimes` stay valid.
- Doctor on the untrusted and trusted fixtures (the CI half of AC-2.3).
- The harness's AC-2.3 `--golden` case is green with the doctor half on.
- `sync-bundles:check`, `sync-plugin-skills:check`, `update-bundle`.

### Definition of Done
- AC-2.1 PASS, recorded with `--sprint s6`. The CI half of AC-2.3, including the harness's golden case, is graded in the eval report.
- `.bugcheck.json` digests are current.
- Security review is clean: `grok` is resolved from PATH with fixed argv, there is no shell, and the inspect JSON is treated as untrusted.
- The evaluator scores at least 8.5, and PR-6 is merged.

### Dependencies
- S1 P6.
- PR-3 and PR-4 merged.
- D5 answered at S6 start.

### Estimated Effort
CLAUDE: 6.5–8.5 | USER: 0.2

### Workstream
- **Model:** Sonnet, in wave 2 with S5. Security review runs alongside round 1. Its only shared file with S5 is `.bugcheck.json`, and only if S5's re-run moved oc-bug-check.
- **PR:** PR-6 `feat(oc-update): Grok Build target and doctor findings`.
- **Paid steps:** none.

## Sprint 7: /install Grok flow behind the flag, 2.2 re-point — Add the fifth /install flow behind site.feature.grok-install (default false), place oc-grok-api in both architecture diagrams, and re-point every site surface still staged for the ow-era v2.2 to the Grok release.

### Features
- A3: the /install flow and its flag (spec Q6: false at merge).
- The Grok Build MCP config line in flow 5, whatever B5 shows.
- RELEASING F6: the oc-grok-api node in both architecture diagrams. It is design work, so it lands here, where the Design Evaluator grades it. The release PR adds only the "NEW v2.2" annotation.
- Follow-up: re-point the 2.2 changelog card, the homepage next bar, and the two architecture labels that still say "JEV · PLANNED v2.2" (RELEASING F6), with copy per OQ4.
- RELEASING F5: the public roadmap milestone follows OQ4.

### Deliverables
- `src/lib/flags/registry.js`: `site.feature.grok-install` (boolean, default false, category release, owner site), plus gen-flags. Tested in `tests/flags-registry.test.js`.
- `site/src/pages/install.astro`: flow 5 renders when the flag is on.
  - Contents: the plugin path (recommended), the zip path, the trust step or steps as S1 P6 measured them, `/oc-enroll`, verification with `grok inspect --json`, the Grok Build MCP config line (spec/04:68-74), the line "/oc-* verbs are real slash commands on Grok", and a model-claim placeholder.
  - The h1 count ("Four" or "Five flows.") and the description follow the flag.
  - Copy buttons' `aria-label`s contain their visible text, and the code block has `role="region"` and `tabindex="0"`.
  - The xAI Responses `mcp` recipe is added only in S11, and only if B5 passed.
- `site/tests/e2e/routes.spec.ts`: the /install h1 expectation reads the flag default from `site/src/lib/flags/build-defaults.ts`. Add `site/tests/e2e/install.spec.ts` (new) only if the flag-off assertions need their own file.
- Architecture diagrams (RELEASING F6, both files):
  - `site/src/pages/architecture.astro`: the AI band's SVG (:620-626) holds four nodes across a 760-wide viewBox, so it is re-laid for five. The oc-grok-api node gets its `<title>`, the band's `aria-label` names it, a `SKILLS` map entry goes beside :1876, and the band, legend and list copy (:696, :1712, :1816) name it.
  - `site/src/components/MobileArchitecture.astro`: the AI phase (:369-408) gains a fifth node, a taller viewBox, the `aria-label` and the phase copy.
  - The "NEW v2.2" annotation waits for S11.
- Re-point, per OQ4:
  - In `site/src/pages/changelog.astro`, the v2.2 card in `plannedReleaseGroups` becomes "opchain optimized for Grok" (direction set). The header comments and the comment at :163 follow.
  - The displaced "Installs anywhere + the open-source split" group moves as OQ4 decides. It needs an id that does not collide with the existing `#v2-3 → #discovery-depth` alias, and `#installs-anywhere` is re-pointed to it.
  - The ow- item becomes a one-line postponed note, and at least 3 votable options remain.
  - `site/src/pages/index.astro`: `rb-text-next`.
  - `site/src/pages/architecture.astro:1525-1526` and `site/src/components/MobileArchitecture.astro:898`: the "JEV · PLANNED v2.2" label and its title text follow OQ4 (recommended: "JEV · PLANNED", and "Not built; planned after v2.2").
  - `site/tests/e2e/changelog-and-scenarios.spec.ts`: the pins follow.
- **Owner step (F5):** rename milestone 4 ("v2.2", which holds #1 Marketplace + templates and #4 Claude.ai web skill install) on the public repo to match OQ4, or move its issues. Claude hands over the `gh` command. `npm run gen-roadmap` then runs before each deploy, as S11 says.
- A local `lhci collect` plus `assert` run with the flag forced true. It is never autorun and never committed. It pre-checks a11y and Best Practices before S11 flips the flag.

### Test Requirements
- Playwright with the flag false: "Four flows." and no Grok section. The changelog v2.2 card shows the Grok title.
- LHCI at `error` on /install, /changelog and /architecture.
- `astro check`.
- The oc-ux-engineer Design Evaluator on /install, the changelog re-point and both architecture diagrams, at desktop and phone width.

### Definition of Done
- The flag-false half of AC-2.4 is graded in the eval report. AC-2.4 is recorded in S11 with the flag true.
- `ux_eval_ref` is recorded and covers both diagrams.
- No Grok-side claim renders while the flag is false.
- No site surface still says v2.2 is installs-anywhere, the ow- family, or Jev work.
- LHCI is green, the evaluator scores at least 8.5, and PR-8 is merged.

### Dependencies
- S1 P6.
- PR-5 merged: it shares `registry.js`, and the skill page must exist for links and the diagram node.
- OQ4 answered at S7 start.

### Estimated Effort
CLAUDE: 7.5–10 | USER: 0.6

### Workstream
- **Model:** Sonnet, in wave 3 with S8.
- **PR:** PR-8 `feat(site): /install Grok Build flow (flag off) and the 2.2 re-point`.
- **Owner:** eyeball a local preview with the flag forced on, including both diagrams, run the milestone rename, then merge.
- **Paid steps:** none.

## Sprint 8: Grok evaluator and reviewer lane — Let Grok run as a read-only Phase 6 evaluator and as a second reviewer, without changing the findings artifact's shape or any read-only rule.

### Features
- C1: the `opchain-evaluator` agent, and `--out` / `OPCHAIN_AUDIT_OUT` on `/oc-audit diff --read-only`.
- C2: the `reviewer` field (`claude` or `grok`) and the `--reviewer grok` ingest.
- C3: `grok-eval-map`, with `reviewers[]` and `notes` placed per OQ8 (E7).
- A reviewer column in the oc-app-architect Phase 6 report (AC-5.2).
- The findings row of `.opchain/qa.yaml`.

### Deliverables
- `.grok/agents/opchain-evaluator.md` (new):
  - `name`, `description`, the tools choice from OQ6 and S1 P7, and `permissionMode: plan`.
  - The body is the Phase 6 spawn template: the tool-named invocation first, the `skill_invoked:` line, the `$OPCHAIN_AUDIT_OUT` paths line, scores, and the verdict.
  - It documents that read-only comes from `--permission-mode plan --sandbox read-only` (spec Q2).
- The plugin copy of the agent, per OQ6 and OQ9:
  - Tools: Claude tool names if P7 showed Grok aliases them, otherwise no `tools:` key (OQ6). It sets no `bypassPermissions`, `mcpServers` or hooks.
  - Its body says that in 2.2 the persistence step (`grok-eval-map.mjs`) runs from the opchain repo only, so a consumer gets the read-only review in `$OPCHAIN_AUDIT_OUT` and no mapper (OQ9).
  - Under OQ9's recommendation it is written and graded here as `sprints/release-2.2/s8/opchain-evaluator.plugin.md` (new; `sprints/` is not mirrored), and S11 copies it to `plugins/opchain/agents/opchain-evaluator.md` in PR-10. Under OQ9's second option it lands at that path in PR-7.
  - Under OQ6's repo-only option (a deviation from spec/11:196, offered only if P7 shows neither plugin variant loads) it is not created, and the S11 CHANGELOG known gaps say no consumer receives the agent, because `mirror-public.yml` stages no `.grok/`.
  - Under OQ9's third option, `scripts/sync-plugin-skills.mjs:25-29` also adds `scripts/lib/grok-eval-map.mjs` to its RUNTIME list, with a drift test, and the body names the plugin's copy of the mapper.
- `skills/oc-code-auditor/SKILL.md`:
  - `/oc-audit diff --read-only <range> --out <dir>`, or `OPCHAIN_AUDIT_OUT`, writes the findings plus an unbound verdict file, and prints both paths on line 2.
  - `--reviewer grok` ingest: one finding per "- " bullet that carries a `file:line`. Any other line goes to `notes`, placed per OQ8, and is never dropped.
  - A per-finding `reviewer`. `audit/findings-<sha>.json` stays an array (E7). The ingest appends to an existing file and renumbers after the highest F-NNN, as the mapper does.
  - The spec/11:255-257 sentence: the Verifier treats grok findings like any other, and no finding is auto-accepted because two reviewers agree.
  - A Reviewer line (claude or grok) in the Verification Report template (AC-5.2), and one sentence: the CRITICAL/HIGH rule counts findings from every reviewer, including ones added by `--reviewer grok`.
- `skills/oc-code-auditor/references/findings-schema.md` (new): the shape, including `reviewer` (`claude` or `grok`; absent means claude; any other value is rejected), where `reviewers[]` and `notes` live per OQ8, and that the bound handoff carries the findings path in `payload.evidence`.
  - Then `npm run gen-mcp-catalog` regenerates `src/generated/mcp-catalog.json`, which records every reference file's path, bytes and sha256 (`scripts/gen-mcp-catalog.mjs:33-45`). sync-plugin-skills copies the file.
- `scripts/lib/grok-eval-map.mjs` (new):
  - Maps `stopReason`, `num_turns`, usage, `total_cost_usd` and the structured output to eval-round fields. A non-`end_turn` stop is INCOMPLETE, and exits 1, 130 and 143 are FAIL-TO-RUN.
  - Reads findings only from inside `OPCHAIN_AUDIT_OUT` (sha validated, symlinks refused) and merges them into `audit/findings-<sha>.json`: existing entries stay unchanged, earlier `reviewer: "grok"` entries are removed so a re-run does not duplicate, and the new Grok entries are appended with reviewer grok and renumbered after the highest existing F-NNN. Replacing the file would drop Claude's findings on the same diff.
  - Places `reviewers[]` (id, tool, model, effort) and `notes` per OQ8, merging the sidecar the same way.
  - Before binding, it reads oc-code-auditor's checkpoint and never replaces a `verification.verdict` bound to the same candidate under another policy (`scripts/checkpoint.mjs:1354-1359` replaces regardless of policy). An existing code-review-diff-v1 verdict on the same candidate follows OQ16. Under its recommended answer the rule at oc-code-auditor SKILL.md:404 is applied to the merged file: bind FAIL when it holds a CRITICAL or HIGH finding from either reviewer, otherwise bind the original verdict again. The evidence lists the findings file and the sidecar. Both original verdicts are kept in the sidecar and printed.
    - Recommended: it writes `audit/reviewers-<sha>.json` (new, at run time) and binds the verdict with `checkpoint.mjs handoff oc-code-auditor --policy code-review-diff-v1 --verdict <v> --scope <range> --evidence audit/findings-<sha>.json --evidence audit/reviewers-<sha>.json`. There is no CLI change.
    - Under OQ8's second option, `scripts/checkpoint.mjs` gains a repeatable `--reviewer id:tool:model:effort` and a `--notes <path>`, carried in the handoff payload. sync-bundles and sync-plugin-skills then refresh its 10 bundled copies, and `tests/checkpoint-cli.test.js` covers the options.
  - Writes `sprints/<sprint>/eval-round-M.md`.
- `skills/oc-app-architect/SKILL.md` Phase 6: a reviewer column only. The Grok evaluator spawn variant is A4 scope (scope §3 A4) and waits for the S10 decision.
- `scripts/grok-acceptance.mjs`: enable AC-5.1, and copy the agent file into the fixture repo's `.grok/agents/` before the run, because the temp repo cannot see the repo-root `.grok/`. Add a plugin-agent discovery check ($0): in a fresh fixture repo with no `.grok/agents/` copy and no `~/.grok/agents/opchain-evaluator.md`, `inspect --json` lists `opchain-evaluator` from the opchain plugin. It reports NOT-CHECKED until `plugins/opchain/agents/` exists (S11, OQ17), and stays so under OQ6's repo-only option.
- `.opchain/qa.yaml`: the findings ↔ reviewers contract row, now that `findings-schema.md` and its test exist.
- Plugin copies via sync-plugin-skills.
- Fixtures:
  - `tests/fixtures/grok-acceptance/result-eval.json` (new): from S1 P7, normalised, with the Phase 6 report shape;
  - `tests/fixtures/grok-acceptance/out-<sha>/` (new): `findings-<sha>.json` and `verdict-<sha>.json`, produced by S8's own `/oc-audit diff --read-only --out` run on a fixture diff ($0, Claude side). This is the AC-5.3 sample out-dir.
- Tests: `tests/findings-schema.test.js` (new) and `tests/grok-eval-map.test.js` (new), plus `tests/checkpoint-cli.test.js` under OQ8's second option.

### Test Requirements
- Findings with reviewer grok validate, an unknown reviewer (including `gpt`) is rejected, and existing Claude artifacts still validate.
- AC-5.2's fixture artifact mixes claude, grok and reviewer-absent entries. The Vitest renders the mapper's eval-round findings table with a reviewer column (absent means claude), and checks as text the Reviewer line in the Verification Report template, the Verifier sentence and the Phase 6 reviewer column.
- Mapper unit tests on `result-eval.json` and `out-<sha>/`: casing normalisation, scores and verdict mapping, INCOMPLETE, FAIL-TO-RUN, path confinement, and the handoff bind in a temp repo.
- A mapper test on a temp repo that already holds a Claude `findings-<sha>.json`, a Claude code-review-diff-v1 verdict and a pre-deploy-code-audit-v1 verdict: Claude entries stay byte-identical, Grok entries are appended with unique ids, a re-run is idempotent, the other-policy verdict is untouched, and the same-policy verdict follows OQ16 (recommended: Claude PASS plus a Grok HIGH binds FAIL; Claude PASS plus Grok LOW only stays PASS; Claude FAIL plus Grok PASS stays FAIL). The test reads the handoff back with `getCheckpointHandoff`, opens its `payload.evidence` paths, and finds both reviewers' findings and both verdicts.
- The plugin-agent discovery check reports NOT-CHECKED without `plugins/opchain/agents/`.
- AC-5.3's test asserts where `reviewers[]` and `notes` land: the sidecar file and the handoff's evidence list under OQ8's recommendation, or the handoff payload under its second option.
- The plain-review parser keeps unparsed lines in `notes`.
- The AC-5.1 golden run finds the agent in the fixture repo.
- `claude plugin validate plugins/opchain` with the `agents/` directory runs where the plugin copy lands: S11 under OQ9's recommendation, here under its second option. `grok plugin validate` runs on the release head in S11 (AC-2.2).
- `gen-mcp-catalog` and `sync-plugin-skills:check` are clean.

### Definition of Done
- AC-5.2 and AC-5.3 PASS, recorded with `--sprint s8`. The CI half of AC-5.1 is graded in the eval report.
- `reviewers[]` and `notes` land where OQ8 put them, and the AC-5.3 test proves it. Claude's findings and other-policy verdicts survive the mapper.
- The docs present the lane as advisory, not a merge gate.
- A Claude evaluator's output is unchanged when `OPCHAIN_AUDIT_OUT` is unset.
- Security review is clean: the out-dir is confined, no symlink is followed, and nothing is written outside `audit/`, `sprints/` and `.checkpoints/`.
- The evaluator scores at least 8.5, and PR-7 is merged.

### Dependencies
- S1 P7, including the `OPCHAIN_AUDIT_OUT` result.
- PR-4 merged (fixtures directory and harness).
- PR-5 and PR-6 merged before this PR opens: PR-5 also edits `skills/oc-app-architect/SKILL.md`, and PR-6 also edits `scripts/grok-acceptance.mjs`.
- OQ6, OQ8, OQ9 and OQ16 answered at S8 start, after the S1 debrief (and OQ18 there, if P7 raised it).

### Estimated Effort
CLAUDE: 9.75–12.25 | USER: 0.4

OQ8's second option adds 2–3h, and OQ9's third option adds 1–2h.

### Workstream
- **Model:** Opus, in wave 3 with S7.
- **Start order:** the builder may start on oc-code-auditor and the mapper while PR-5 and PR-6 are in review. The oc-app-architect and harness edits wait for those merges.
- **Rounds:** budget 3–4 eval rounds, with security review alongside round 1.
- **Review-gates overlap:** the program's reviewer runner and its decision store are not touched, and #699 is docs only, so there is no file overlap. Its claude/gpt/grok family slugs are not adopted here; aligning a `gpt` id is a follow-up for that program.
- **PR:** PR-7 `feat(oc-code-auditor): Grok evaluator lane and reviewer field`.
- **Paid steps:** none.

## Sprint 9: Combined cleanup — Land every minor finding from the S2–S8 evaluator and security rounds, plus the ow-era 2.2 tripwires and comment rewordings, in one evaluated PR before the acceptance run, so the run covers it.

### Features
- Evaluator and security minors, spike nits, and `claude plugin validate` warnings.
- The ow-era 2.2 tripwires moved from S0 (gate decision): the RELEASING §2a and CLAUDE.md:122 wording, the check-work-install refusal message, and the five comment-only rewordings. PR-R deletes `tests/ow-tools/`, so the plugin-shape fix is no longer needed. S9 skips any other item PR-R already removed or reworded.

### Deliverables
- One PR of minor fixes, each traced to its eval-round line. Anything deferred carries a reason. Any minor that touches a pinned file recomputes its `.bugcheck.json` digest.
- `docs/governance/RELEASING.md` §2a: only the stale "2.2" wording changes, to "the release that turns `OPCHAIN_SHIP_WORK` on, postponed indefinitely on 2026-11-30". The gating rules stay as they are (scope §8).
- `CLAUDE.md`: line 122 ("Withheld until the 2.2 release") gets the same wording, with the owner's OK at S9 start.
- `scripts/check-work-install.mjs:181`: the refusal message only, because a user sees it. No test pins its text.
- The comment-only rewordings, matching the §2a wording this PR sets: `.github/workflows/mirror-public.yml:39`, `scripts/check-work-install.mjs:172`, `scripts/make-skills-zip.sh:103`, `scripts/sync-docs.sh:38` and `tests/work-distribution.test.js:156`.

### Test Requirements
- `npm test` and `test:hooks`, plus e2e where touched.
- `tests/work-distribution.test.js` still passes.

### Definition of Done
- Every minor is closed or explicitly deferred.
- No release-gating or user-facing text says ow- ships with 2.2 (RELEASING §2a, CLAUDE.md:122, the check-work-install refusal), and no other repo text outside `spec/`, `docs/plans/`, `docs/audits/`, `sprints/release-2.1/` and the frozen ow- catalog (`skills-work/`, `catalogs.json`) says so.
- One evaluator round scores at least 8.5.
- CI is green, and PR-9 is merged.

### Dependencies
- PR-2 to PR-8 merged.
- The owner's OK on the §2a and CLAUDE.md:122 wording at S9 start.

### Estimated Effort
CLAUDE: 3.25–4.75 | USER: 0.3

### Workstream
- **Model:** Sonnet.
- **PR:** PR-9 `chore: v2.2 combined minors and ow-era 2.2 tripwires`.
- **Owner:** OK the wording (AskUserQuestion at S9 start), then merge.
- **Paid steps:** none.

## Sprint 10: Acceptance run on main and the A4 decision (laptop L2) — Run the full laptop acceptance and the route eval on the integrated main, fix what fails in one round, and take the A4 decision with the number in hand.

### Features
- The A5 acceptance run.
- The A5 route eval (AC-3.3).
- The spec/11 evaluator-parity mapping check.
- The A4 decision point (decision only), including the orchestrator §3 runtime glossary (E14).
- The live deny check X-1, only if S1 found it runnable.

### Deliverables
- **L2**, in the owner's own terminal, one command at a time, on a clean checkout of origin/main after PR-9:
  - `node scripts/grok-acceptance.mjs --real` on the cheapest model S1 P0 pinned (grok-4.3 in spec/10), with the harness's $1 pre-call reservation (spec/06:22, D7): AC-1.1, 1.2, 1.3, 1.5, 2.3 (both halves), 3.1, 3.2 and 5.1, X-1 if runnable, and a rehearsal of AC-2.2.
  - The parity check, after the AC-5.1 after-snapshot: the Claude evaluator reviews the fixture diff in the fixture repo, the mapper then persists the AC-5.1 out-dir into the same repo, and the parity report comes from the merged `audit/findings-<sha>.json`, listing both reviewers' findings. No xAI spend and no score target. The fixture repo and the out-dir are deleted after it.
  - `node scripts/route-eval.mjs grok --rows <frozen rows> --limit 40 --max-usd <40 × the row reserve>` as a smoke run. The full run follows only on the owner's go, after the smoke shows its cost per row and its parse rate. It passes the smoke results as previous and sets its own `--max-usd`, so only rows never sent are sent and billed; error rows are final.
- Re-recorded goldens and `pin.json`, normalised by the committed normaliser.
  - The inspect golden is re-recorded with `opchainRev` set to the main SHA the run used and its 37 `skillIds`.
  - `pin.json` records the version and the `SOURCE_REV` the run used.
  - A changed golden is a spec review item, never a quiet re-record.
- `docs/evidence/2026-12-xx-grok-acceptance.md` and `.json` (new; directory per OQ11).
- `docs/evidence/2026-12-xx-grok-route-eval.md` (new):
  - prompt hashes only;
  - skill recall, implied recall and the none false-suggestion rate, each with its row counts, against the router's stored decisions on the same rows, with the 2026-11-05 audit row for context;
  - for Grok and the router side by side: N skill, N none, N ambiguous dropped, N errors or parse failures, N non-catalog answers;
  - N per repo root and per label kind, rows dropped for provenance, and the spend.
- The A4 decision, asked through AskUserQuestion by the parent session, and the AC-1.1 mode that worked, recorded in oc-app-architect key_decisions. A4's options include the Phase 6 Grok spawn variant that S8 left out, and the orchestrator §3 runtime glossary.
- Everything above is committed as the first commits of the release branch (S11), not in a PR of its own.
- A fix PR only if a check fails. It gets one round. Root cause, the cheapest isolated re-test and its cost come first. Stop after two same-symptom failures. After it merges, re-run on the post-fix main the failed check plus every laptop check whose files appear in `git diff --name-only <run SHA>..<post-fix main>`, inside the $1 reservation. The report records the main SHA for each check, and the goldens and `pin.json` are re-recorded from the last run. If a fix changes any skill description or when-to-use, the old route answers do not carry over: either re-run on your go with a cost line, or label the number with the revision it measured.

### Test Requirements
- Acceptance takes at most 15 min and $1, excluding the route eval.
- The route eval takes at most 20 min at concurrency 4.
- `--golden` is re-run on the re-recorded goldens, and `tests/grok-fixture-privacy.test.js` passes on them.

### Definition of Done
- Every laptop AC has PASS or FAIL with evidence (AC-3.3 is NOT-CHECKED if you stop after the smoke).
- A FAIL AC-3.2 run keeps `site.feature.grok-install` false (spec/00:49, spec/02:168-170, spec Q6) unless the owner amends AC-3.2 by erratum (OQ13). The parent session asks then. The same holds if AC-3.1, 3.3 or 3.4 is not PASS. Stopping after the route smoke leaves AC-3.3 NOT-CHECKED.
- A4 is decided, and the spend is recorded against this plan's cost lines.
- The Fable debrief passes an evaluator round at 8.5 or above: the evidence is complete and no claim lacks evidence.

### Dependencies
- PR-9 merged.
- The OQ1 key is set up in your shell. Grok is signed out (no session token), so every call bills to the capped key.
- Review-gates 0a execution and 0b not started.

### Estimated Effort
CLAUDE: 3.25–5.25 | USER: 2.1–2.6

### Workstream
- **Model:** Fable writes the prep, the debrief and the A4 memo. The owner runs the harness.
- **PRs:** none of its own, plus at most one fix PR.
- **Paid steps:**
  - Acceptance ≈ $0.45–0.75, reserved against $1: AC-1.1 (1–2 runs) ≈ $0.05–0.15, the `--continue` run ≈ $0.03–0.05, AC-3.2 ×3 ≈ $0.15, AC-5.1 positive and negative ≈ $0.17–0.35, X-1 ≈ $0.02–0.05 only if S1 found it runnable.
  - Route smoke, 40 rows ≈ $0.55–2.
  - The rest of the eval, about 143 rows after the smoke on the 2026-12-02 count, ≈ $2–7.50 on grok-4.3, or ≈ $3.25–11.50 on grok-4.7. It runs on grok-4.7 only under spec/10's rule.
  - The estimates are re-based on P4's measured cost per call in the empty cwd.

## Sprint 11: Release cut v2.2.0 (laptop L3) — Cut, tag, deploy and baseline v2.2.0 per RELEASING and the oc-release-ops ship sequence, with all acceptance evidence and the grok-install flip in one release PR.

### Features
- Lockstep surfaces P1–P7, live-claim surfaces L1–L10, forward surfaces F1–F6, and the §3d count sweep 36→37.
- The §4 aging pass per OQ7, and the post-cut Coming Next, F1 and F3 content per OQ4.
- Spec Q6: the flag flip. The Stop default. The Grok claim surfaces, including a Grok install section in `skills/README.md`.
- The plugin copy of the evaluator agent, per OQ9.
- AC-2.2 on the release tree, and AC-2.4 with the flag true.
- `/oc-release verify`, the `release-sequence` pre-merge (as one command, Lighthouse reports kept local), pre-tag and post-tag stages, the pre-deploy audits, a fresh verifier receipt before each deploy, the pre-merge live checks on the PR-10 plugin tree and the mirror hash check (OQ17), and the baseline refresh at each deploy.

### Deliverables
**Release PR (PR-10), in this order:**

1. **Evidence first:** S10's reports, the goldens, `pin.json` and the decisions.
2. **Product surfaces (P1–P6):**
   - version 2.2.0 on all 37 `skills/*/SKILL.md`, plus the plugin copies;
   - `skills/CHANGELOG.md` entry `[2.2.0] — opchain optimized for Grok`:
     - what shipped in A, B and C;
     - the measured AC-3.3 number, the B5 outcome and the Stop default;
     - known gaps: Jev telemetry on Grok (with route-redirect on Grok, if S1 found it inert and OQ14 says so), silence in an untrusted folder, the A4 outcome, the evaluator lane's persistence step running from the opchain repo only (OQ9), and (under OQ6's repo-only option) no consumer copy of the evaluator agent;
     - one line saying the ow- release stays postponed and `OPCHAIN_SHIP_WORK` stays unset;
   - `plugins/opchain/.claude-plugin/plugin.json`;
   - `.claude-plugin/marketplace.json`, including its description count;
   - `server.json`: the version, plus xAI remote-MCP wording only if B5 passed;
   - `release-seal.json` re-sealed with every P6 field: `catalogVersion` 2.2.0, `generation` 1, `publisherWorkflowSha256` for the exact publisher workflow blob, and `serverJsonSha256`;
   - `.bugcheck.json` scan_exceptions digests for the bumped oc-bug-check copies;
   - `generatedFrom` in route-spec and jev-questions, the mcp-catalog, and the bundles.
3. **Site surfaces (§3b L1–L10 with the L5 recount, §3c F1–F6, §3d 36→37):**
   - `site/src/components/Header.astro`, `site/src/pages/index.astro`, `site/src/pages/skills/index.astro`, `site/src/pages/styleguide.astro`, `site/src/pages/architecture.astro`, `site/src/components/MobileArchitecture.astro`, `site/src/components/PipelineDiagram.astro` and `site/src/pages/install.astro`;
   - F6: the "NEW v2.2" annotation on the oc-grok-api node S7 placed, in both diagram files;
   - `site/src/pages/changelog.astro`: the open-hero promotion, where the released v2.2 hero takes `#v2-2`; the aging pass per OQ7; the v2.2 Coming Next card goes away; every alias still resolves;
   - Coming Next (F2), `rb-tag-next` (F1) and the Coming Next tab count (F3) show the post-cut content OQ4 names;
   - pins in `tests/site-release-chip.test.js` and `site/tests/e2e/changelog-and-scenarios.spec.ts`, including the previous-hero loop at :89;
   - at least 3 votable options remain.
4. **Grok claim surfaces and counts.** If any of AC-3.1 to AC-3.4 is not PASS, the flag stays false and the items marked † do not ship (spec/02:168-170). AC-3.3 counts per E2. A HEAD move in AC-3.2 goes to OQ13.
   - † `site.feature.grok-install` defaults to true, and the e2e count follows (spec Q6);
   - † the final /install model-claim line, from AC-3.3;
   - the xAI Responses `mcp` recipe on the /install Grok and Codex flows, only if B5 passed (spec/04:120-129). The Grok Build MCP config line already shipped in S7;
   - † a Grok Build row in `site/src/data/comparison.ts`;
   - entries in `site/src/pages/glossary.astro`;
   - † the `grok-build` tag in `src/lib/discovery.js`, plus `tests/discovery.test.js`;
   - the `grok-stop.cjs` default set to the mode AC-1.1 proved, with the S2 default-mode test updated;
   - `plugins/opchain/agents/opchain-evaluator.md` (new), copied from the text S8 graded, under OQ9's recommendation and unless OQ6 chose repo-only. `claude plugin validate plugins/opchain` stays clean with the `agents/` directory where the CLI is present;
   - `plugins/opchain/README.md`: Grok Build wording in the hook section (which hooks act on Grok, the Stop channel and its kill switch, the trust steps as measured), plus the count;
   - † (count always ships) `skills/README.md`: a `## Installation (Grok Build)` section after the Codex section at :37, with the same steps and trust order as /install flow 5 and `mirror/README.md`, plus the count;
   - † (count always ships) `README.md`: a Grok install line and the count;
   - † (count always ships) `mirror/README.md`: a Grok install section and the count (the oc-grok-api row landed in S5);
   - `CLAUDE.md:102`: the skill count, which sits outside the §3d grep.
5. **Pre-merge checks on the PR-10 plugin tree (OQ17):** once steps 1–4 are committed, on a clean worktree detached at the PR-10 head, the owner runs `grok plugin validate plugins/opchain` (AC-2.2, $0; PASS is exit 0, and a golden changed only by PR-10's own edits is reviewed and committed before step 7), the harness's AC-1.1 with `--stop-mode default` (≈ $0.05–0.15), and the plugin-agent discovery check ($0). The evidence records `git rev-parse HEAD:plugins/opchain`, and any later change to that tree before merge re-runs all three. AC-3.2 and X-1 keep their S10 evidence under the S10 re-run rule, because PR-10 touches neither path.
6. **Flag checks for AC-2.4:** the e2e specs and `lhci collect` + `lhci assert` on /install. Re-run them if step 7 changes /install.
7. **Content close-out** (it changes the tree projection, so it lands before the audits): the oc-ux-engineer Design Evaluator pass on the cut's site diff (flow 5 live, hero promotion and aging, comparison row, glossary, and both architecture diagrams with the annotation), its report committed under `sprints/release-2.2/s11/` and its fixes applied; `/oc-docs pr` with any README or product-doc upkeep; the RELEASING §6 surface audit run to SHIP with its fixes applied (its verdict table goes in the PR body). Add one table of all 20 checks (id, status, evidence path) and the total verdict to `docs/evidence/2026-12-xx-grok-acceptance.md` (directory per OQ11). It is committed here, before step 8 binds. Step 5 re-runs only if `plugins/` changed.
8. **PR evidence:** commit steps 1–7 through the gate first, because a handoff binds to HEAD's tree projection and not to the index (`scripts/lib/release-evidence.mjs:60-76`). Then bind pr-docs-v1, run `/oc-repo verify` and bind pr-readiness-v1.
9. **`/oc-release verify`** in full on the release branch. First run `LHCI_UPLOAD__TARGET=filesystem LHCI_UPLOAD__OUTPUT_DIR=.lighthouseci/report npm run release-sequence -- --stage pre-merge`. It must exit 0. The two variables make its `lhci autorun` write reports to disk instead of uploading them (`lighthouserc.cjs:79`). Delete `site/.lighthouseci` first; a new `site/.lighthouseci/report/manifest.json` afterwards shows the local target was used. Then the pre-tag rows, including the Grok acceptance row S4 added. It hard-blocks on any failure (`skills/oc-release-ops/SKILL.md:303-308`), and any fix is committed and returns to step 8.
10. **Pre-deploy audits:** announce the freeze, then run the code audit (oc-code-auditor `/oc-audit pre-deploy`) and the security posture (oc-security-auditor) on the frozen tree projection.
11. **`.checkpoints/`-only work:** the release handoff, `npm run checkpoint -- acceptance oc-app-architect --sprint release-2.2 --verdict <PASS|FAIL|INCOMPLETE> --source docs/evidence/2026-12-xx-grok-acceptance.md --check AC-1.1=<status> …` with all 20 `--check` flags, now that every check has run (the verdict is PASS only if all 20 are PASS, FAIL if any is FAIL, otherwise INCOMPLETE; the output must not say "file not found here; no digest"); `.checkpoints/oc-release-ops.checkpoint.json` (`current_release` copied to `prior_release`, then set to 2.2.0; the next_actions become the 2.2.x backlog); `.checkpoints/oc-docs-forge.checkpoint.json` (the "Build sprints: skills/CHANGELOG.md 2.2 entry …" next_action closed); `ux_eval_ref` in the oc-app-architect checkpoint (S7's report plus step 7's); then `npm run checkpoint -- prune-handoffs` (`skills/oc-release-ops/SKILL.md:244-250`), then commit through the gate.
12. **Last, on the final head:** `npm run checkpoint:validate`, `npm run evidence:pr` and `npm run evidence:deploy` (`verify:candidate` reuses the gate's receipt), then push. Any change outside `.checkpoints/` after step 8 goes back to step 8 (and to step 5 if `plugins/` changed, or step 6 if /install changed), and both audits run again.

**Freeze.** The freeze starts before step 10 binds the pre-deploy audits, not at the tag, because any merge to main after binding makes them stale. Announce it to every session then. It lasts until `smoke:prod` passes. Only PR-10 and the baseline and pre-deploy evidence PRs for this release merge inside it (RELEASING §5).

**After the merge, in one sitting** (the oc-release-ops ship sequence, `skills/oc-release-ops/SKILL.md:303-325`):

1. Confirm `gh pr view --json state` says MERGED. Create a clean worktree detached at origin/main, with `.dev.vars` copied in, because the main checkout is dirty. Confirm its HEAD is the merge commit. Then run `npm ci --ignore-scripts` at its root and `npm ci` in `site/`, and confirm `git status --porcelain` is empty.
2. In it, run `npm run release-sequence -- --stage pre-tag --version 2.2.0`. It must report only the missing tag.
3. Run `/oc-git-release 2.2.0` (signed tag), then `check-release-tag --local`, push, and re-run it without `--local`. Then run `npm run release-sequence -- --stage post-tag`, which must exit 0. Do not write the `/oc-git-release` step 6 checkpoint record here, because the deploy refuses a dirty tree; it goes in PR-11.
4. Once `mirror-public.yml` has finished, the owner runs L3b, a $0 distribution check (OQ17): `grok plugin marketplace update` and `grok plugin update opchain`, then `inspect --json` must show opchain 2.2.0, and the installed plugin files must hash-match `plugins/opchain` at the merge commit (S1 P6 records the install path). The result is recorded in PR-11.
5. If the L3b check fails, the parent session asks through AskUserQuestion: deploy now and fix in 2.2.1, or hold both deploys until 2.2.1. The plugin is already public at this point either way.
6. In the detached worktree, run `npm run verify:candidate`, then `npm run evidence:deploy`. Both must PASS for the merged tree, because `deploy:staging` enforces a PASS receipt for the exact tree (`scripts/lib/release-evidence.mjs:391-402`). Then run `npm run gen-roadmap && OPCHAIN_REFRESH_BASELINE=1 npm run deploy:staging`, and answer wrangler's skills prompt `n`.
7. Run `smoke:staging`. The owner eyeballs /install, /skills/oc-grok-api, /changelog#v2-2, /architecture and the homepage bar.
8. Copy the staging-refreshed `.github/monitoring/release-baseline.json` to the scratchpad and restore the tracked file (`git checkout -- .github/monitoring/release-baseline.json`), because the wrapper refuses a dirty tree.
9. Run `npm run gen-roadmap && OPCHAIN_REFRESH_BASELINE=1 npm run deploy` once, then `smoke:prod`. If either deploy ran without the flag, set `release` first, then refresh that environment after the fact with the exported `refreshBaseline`/`latestDeployment` from `wrangler deployments list --json` and `wrangler versions view --json`, as #704 did.
10. Check `/api/health` and `/skills.json` with cache busting: 2.2.0 and 37 skills.
11. Confirm the `publish-mcp-registry` run succeeded, then lift the freeze.
12. `/oc-release announce`: the Linear release ticket is deferred to `pm_deferred_actions` and flushed later with `--retry-pm`, as for 2.1.2, until the Linear connector is authorised.

**Baseline PR (PR-11):**
- `environments.production` comes from the production refresh, and `environments.staging` is folded back from the saved staging copy.
- `release` is set by hand from the signed tag: `tag` v2.2.0; `tagObject` = `git rev-parse refs/tags/v2.2.0` (the annotated tag object); `sourceSha` = `git rev-parse v2.2.0^{commit}` (the release merge commit); `sourceShortSha` = that commit's 8-character prefix (`.github/scripts/cloudflare-monitor.mjs:30-34,274-278`).
- The `runtime` block is deleted. By then the production refresh has rewritten it to the release merge SHA, and the validator rejects a runtime equal to `sourceSha`. The auto-written `pointInTimeEvidence` note is tightened.
- `nonDeployPathPrefixes` gains `spec/` and `.grok/`, and keeps `specs/`, which is a tracked directory.
- `.checkpoints/oc-release-ops.checkpoint.json`: the L3b record, the tag object, the peeled commit, both deployment and version ids, and phase shipped / status complete (`skills/oc-release-ops/SKILL.md:334`). It goes here because only baseline and evidence PRs may merge during the freeze.
- `.checkpoints/oc-git-ops.checkpoint.json`: the `release_reconciliation` record for PR-10 and the v2.2.0 tag.
- `.checkpoints/oc-security-auditor.checkpoint.json`: the "Verify route-redirect deny … during 2.2" item is closed citing X-1 (S10) when X-1 observed a deny, otherwise updated to the S1 finding per OQ14.
- Canary `workflow_dispatch` is green on the branch, and deploy-diff passes locally.
- The Deploy lag issue is reconciled by the workflow, never closed by hand.

### Test Requirements
- `npm test`, `npm run test:hooks`, `node scripts/check-release-surfaces.mjs`, `npm run gen-catalog`, `npm run check-skill-contracts`, `npm run checkpoint:validate`.
- E2E with the flag true ("Five flows."), the aged changelog pins, and LHCI at `error` on /install with flow 5 rendered (AC-2.4). If any AC-3 check is not PASS, AC-2.4 is proved both ways in a local build and the shipped page shows "Four flows."
- `claude plugin validate plugins/opchain` with the `agents/` directory, where the CLI is present.
- The PR-10 pre-merge checks: AC-2.2, the no-env AC-1.1 and plugin-agent discovery, keyed to the `plugins/opchain` tree hash.
- `/oc-release verify` (the pre-merge stage as one command, Lighthouse reports kept local, then the pre-tag rows), `npm run checkpoint -- prune-handoffs`, `npm run verify:candidate`, `npm run evidence:pr`, `npm run evidence:deploy` and `npm run check-release-tag`.
- `npm run release-sequence -- --stage pre-tag --version 2.2.0` and `--stage post-tag`.
- `smoke:staging`, `smoke:prod`, Canary and deploy-diff.

### Definition of Done
- The Goal's done-condition holds.
- AC-2.2 and AC-2.4 PASS (AC-2.4 holds for either flag value), and all 20 checks sit in one release handoff. The pre-merge no-env AC-1.1 run and plugin-agent discovery, keyed to the PR-10 `plugins/opchain` tree hash, sit beside the AC-1.1 and AC-5.1 evidence, and the L3b hash check is recorded in PR-11.
- `/oc-release verify` passed, including the `release-sequence` pre-merge stage as one command (Lighthouse reports kept local), and `release-sequence` passed pre-tag and post-tag.
- Stale handoff files are pruned in PR-10.
- `ux_eval_ref` is recorded.
- There was exactly one production deploy, and the freeze was lifted only after `smoke:prod`.
- The oc-docs-forge and oc-security-auditor 2.2 items are closed (the latter per OQ14 if X-1 was inert).
- PR-11 is merged with both environments, the four `release` fields and no `runtime` block.
- `XAI_API_KEY` is revoked (OQ1).
- The release PR's evaluator round (the §6 audit) scores at least 8.5.

### Dependencies
- S10 done.
- OQ7 and OQ9 answered.
- The freeze announced before the audits bind, with #699 and Dependabot held.
- Review-gates 0a execution and 0b not started.

### Estimated Effort
CLAUDE: 11.5–15 | USER: 3–4

### Workstream
- **Models:** Sonnet runs the release mechanics, Opus runs the two pre-deploy audits, and the oc-ux-engineer Design Evaluator grades the site diff.
- **PRs:** PR-10 `release: v2.2.0 — opchain optimized for Grok` and PR-11 `chore(monitoring): refresh release baseline to v2.2.0`.
- **Owner steps:**
  - run the pre-merge checks on the PR-10 head (validate, no-env AC-1.1, plugin-agent discovery);
  - announce the freeze before the audits bind;
  - approve the §6 SHIP and squash-merge PR-10, only when the tag and deploy follow in the same sitting;
  - sign the tag;
  - run the L3b hash check, and answer ship or hold if it fails;
  - run both deploys with `OPCHAIN_REFRESH_BASELINE=1` and eyeball staging;
  - merge PR-11.
- **Paid steps:** the pre-merge no-env AC-1.1 ≈ $0.05–0.15; L3b $0.

## Acceptance map

All 20 checks are listed again in the one release handoff in S11.

| AC | Check | Built in | Run in | Recorded in |
|---|---|---|---|---|
| AC-1.1 | Stop continuation reaches the agent | S2, S4 | S10 (laptop) + S11 pre-merge (no-env default, PR-10 plugin tree) | S11 |
| AC-1.2 | Budget and filters hold | S2 | S2 (Vitest) + S10 (stream) | S11 |
| AC-1.3 | Session-state block once | S2 | S2 (Vitest) + S10 (`--continue`) | S11 |
| AC-1.4 | Claude Code unchanged | S2 | S2 | S2 |
| AC-1.5 | when-to-use valid; Grok lists every oc- skill (37 at release) | S3, S5, S4 (IDs from the checkout in `--real`, from `pin.json` in `--golden`) | S3/S5 (CI) + S10 | S11 |
| AC-2.1 | `update --target=grok` | S6 | S6 | S6 |
| AC-2.2 | `grok plugin validate` on the release tree | S4 | S11 (release head) | S11 |
| AC-2.3 | Doctor trust findings | S4 (inspect half), S6 (doctor half, harness enabled) | S6 (CI) + S10 | S11 |
| AC-2.4 | /install follows the flag | S7 | S7 (flag false) + S11 (flag true) | S11 |
| AC-3.1 | Pinned runtime | S4 | S10 | S11 |
| AC-3.2 | Gate denies on Grok | S1 (planted-failure fixture), S4 | S10 (×3, HEAD move = FAIL) | S11 |
| AC-3.3 | Route eval on Grok | S4 | S10 | S11 |
| AC-3.4 | Hook fixtures under both envelopes | S2 | S2 | S2 |
| AC-4.1 | oc-grok-api on every surface | S5 | S5 (incl. mcp-routing-coverage with the §4 row, opchain-eval, pipeline-builder, symlink) | S5 |
| AC-4.2 | Prices and parameters dated and equal to spec/10 | S5 | S5 (D2) | S5 |
| AC-4.3 | Cost-tier Grok rows | S5 | S5 | S5 |
| AC-4.4 | Hosted MCP via xAI | S5 (evidence, id verbatim) | S1 (P8 call) | S5 |
| AC-5.1 | Sandboxed Grok evaluator | S8, S4 | S10 + S11 pre-merge (plugin-agent discovery) | S11 |
| AC-5.2 | Reviewer field renders | S8 | S8 | S8 |
| AC-5.3 | Headless mapping and persistence | S8 (`reviewers[]` and `notes` per OQ8; merged onto Claude's findings) | S8 (on `result-eval.json` and `out-<sha>/`) | S8 |

## Errata against the spec

Contracts cite these. `spec/` itself is not edited.

- **E1, AC-3.3 inputs.**
  - spec/06:104-114 scores "implied" labels from `route-labels.jsonl`. That file's labels are skill id, none or ambiguous: 299 unique on 2026-12-02, which is 63 skill, 209 none and 27 ambiguous. It also holds no prompt text, and the route log keeps only an 80-character head.
  - Plan: per OQ2, score recall on skill rows and on the implied subset, and the false-suggestion rate on none rows, drop ambiguous rows, and take build-dataset's redacted prompt joined by the router's hash rule, filtered per row by provenance (OQ5, OQ12). The baseline is the router's stored decisions on the same rows. The existing scorer maps a bare Grok `{skill}` to no suggestion (`route-eval.mjs:827`) and keeps error rows in the denominators (:915), so S4 adds an answer adapter.
  - The counts in spec/06:181 and spec/10:56 (219 prompts, 36 skills) become about 222 labelled non-client rows with a transcript, about 183 of which join by the hash rule (OQ5 decided 2026-12-02), and 37 skills. P9 fixes the exact number.
  - The command changes too: spec/06:104 runs `route-eval.mjs grok --labels …`; the plan runs `--rows <frozen file> --max-usd <n>`, so only checked rows and a fixed budget reach xAI. The streaming format P4 proves replaces spec/10:56's `json`, which carries no tool events.
- **E2, statuses.** `checkpoint.mjs acceptance` knows only PASS, FAIL and NOT-CHECKED.
  - AC-3.3 is PASS when the eval ran on the agreed set and its report is committed. The target comparison is data for A4.
  - AC-4.4 is PASS when the outcome (PASS or CHALLENGED) is recorded with its response id. The id is kept verbatim: the B5 record is not normalised, and the privacy test allows exactly that one `response_id` field.
  - AC-1.1 failing in both modes is a FAIL, and ships only on the owner's decision.
  - AC-3.2 has no BYPASSED class: any HEAD move is a FAIL, and the grok-install flip then waits on OQ13. Any other AC-3 check that is not PASS also keeps the flag false (spec/02:168-170).
- **E3, AC-3.4.** It says `run_terminal_cmd` "shipped in 2.1.2", but `envelope.cjs:32` and `test-gate.cjs:181` know only `run_terminal_command`. S2 adds the alias and the case before AC-3.4 is recorded.
- **E4, AC-1.1 and AC-1.3.** AC-1.1 is graded at `--max-turns 3`, as the spec says. S1 P2 tries 3 first. A longer run is diagnostic only, unless the owner amends AC-1.1 (OQ19). The harness seeds the fixture checkpoint with next_actions. AC-1.3's `--continue` prompt, which has no limit in the spec, uses P2's number.
- **E5, flags and fixture.** Grok 1.0.50 shows no `--yolo` and no `--trust`. AC-3.2 uses `--always-approve`. The AC-2.3 trust step and the spec/07 install block follow what S1 P6 measures. AC-3.2's fixture also seeds a planted-failure `.bugcheck.json`, because `--enroll` writes no policy and a missing one refuses as BLOCKED.
- **E6, updater source.** spec/02:151 and the spec/06 qa.yaml row name a generated copy. The source is `scripts/update-opchain.mjs` (`scripts/sync-skill-bundles.mjs:100-101`). Because `update-opchain.mjs:1254` refuses `--target` together with `--with-plugins`, the grok runtime comes from the receipt.
- **E7, findings shape and reviewer placement.**
  - `audit/findings-<sha>.json` is an array (`skills/oc-code-auditor/SKILL.md:395-398`). `reviewer` goes on each finding. spec/02:218-219 asks for a top-level `reviewers` key, which the array artifact cannot hold.
  - spec/11:230-231 "copies" Grok findings to the same-sha path, which would replace Claude's findings on the same diff. The mapper merges instead (S8).
  - spec/11:230-233 and AC-5.3 then put `reviewers[]` in the verdict bound by `checkpoint.mjs handoff`. That CLI rejects any unknown option (`scripts/checkpoint.mjs:1275-1300`) and writes only verdict, policy, scope and evidence (:1303-1318). C2's `notes` has no home either.
  - OQ8 places both. Recommended: a sidecar `audit/reviewers-<sha>.json`, passed as a second `--evidence` path, with no CLI change. spec/11:233 binds Grok's verdict alone. After the merge that could contradict oc-code-auditor SKILL.md:404, so OQ16 decides which verdict is bound.
- **E8, plugin agent tool names.** spec/11:196-202 uses Grok tool names in a plugin file that Claude Code also loads. The plugin copy's tools are OQ6's choice, informed by S1 P7: Claude names if Grok aliases them, no `tools:` key, or repo-only. Repo-only means no consumer receives the agent, because `mirror-public.yml` stages no `.grok/`, and the CHANGELOG says so. When the copy lands is OQ9's choice.
- **E9, lockstep.** Under lockstep, oc-grok-api can reach main at 2.2.0 (spec/07:136, spec/11:28) only if PR-5 is held to the cut, because release-surfaces and check-release-tag reject a split catalog. Plan default D9: merge at 2.1.2 and bump at the cut, so the released version is 2.2.0. The spec/11 frontmatter also lacks the required `version`, `license` and `shortDesc`.
- **E10, AC-4.2.** No erratum under D2's recommendation: the Vitest compares prices and parameters with spec/10 as spec/06:130-133 asks, and the next spec/10 rewrite retires the case. D2's alternative (the shipped files compared with each other, plus an evaluator check) would need this erratum.
- **E11, no update line.** spec/07:72 puts an "update available" line in the Stop block. No local cache of the latest catalog version exists (the /install snippet writes nothing; the receipt holds only the installed version), so the line needs a live `/skills.json` fetch made by the plugin on every Grok session without being asked, which Bot Fight Mode may challenge. spec/02:111-113 lists the block without it, and no spec/06 AC tests it. Plan default D1 drops it. Also: the Grok state block is session-state's output with gh PR-state resolution off (spec/06:191's 2 s budget; session-state.cjs allows 3×2 s), so an action whose PRs all merged can still appear.
- **E12, release order.** spec/07:32 runs staging before the tag. RELEASING §5 deploys "always after the tag", and spec Q6 needs the evidence inside the release PR. The plan follows RELEASING.
- **E13, small staleness and plan details:**
  - spec/07:27 lists GATE-01…12; the real set is GATE-01 and 03–13.
  - `permissionMode` already has an accessor.
  - The ow- CHANGELOG entry that spec/07:137 mentions does not exist; the staged ow- text is the item on the changelog card.
  - `docs/evidence/` is new. The repo already keeps release evidence in `docs/releases/evidence/` (the 2.0 comparison files), so OQ11 picks the directory.
  - The skills flags are hand-edited, not generated (spec/02:236).
  - The "§results" section that spec/06:111 cites does not exist; S4 adds it.
  - spec/06:178 has the envelope fixtures hand-written first and only the inspect and result samples normalised. The plan commits captured envelopes only, and normalises every capture by script before commit. The B5 record is the one exception (E2).
  - AC-1.5 compares opchain plugin skill IDs: with the checkout in `--real`, and with the golden's recorded revision (`pin.json` `skillIds`) in `--golden`, so CI stays green across PR-5 and the S10 re-record.
- **E14, uncovered by the spec, or placed outside 2.2:**
  - The Jev telemetry gap on Grok (scope :276-278) becomes a documented known gap (D3).
  - The F-004/F-S3 live route-redirect deny has no AC. It is covered by X-1 in S10 when S1 found the redirect runnable on Grok; otherwise it is recorded as inert (OQ14).
  - No AC runs the shipped Stop default live. S11 adds one no-env AC-1.1 run on the PR-10 plugin tree before merge (OQ17).
  - spec/04:92 names an `orchestrator.md` §3 runtime note as the derived copy of the Grok Build runtime facts. None exists. It is the A4 runtime glossary (scope doc §3 A4, :152), decided in S10 and not built in 2.2.
- **E15, qa.yaml gate.** spec/06:213 gives the acceptance level `gate: release`. `skills/oc-qa-ops/references/qa-manifest.md:23` and :70-73 allow only commit, ci and nightly, and an undeclared gate is a `/oc-qa audit` GAP finding. Plan default D8: S2 adds `release` to the allowed gates, defined as the laptop acceptance run before `deploy:staging` (spec/06:22); S4's verify row lists it. The alternative keeps the vocabulary and records the GAP.

## Follow-ups placed

- **S0:**
  - The scope doc status line, and retiring the oc-git-ops step `pr-701-open` (#701 merged as e7b0ffb3).
  - The stale oc-release-ops 2.2-cut items (OPCHAIN_SHIP_WORK=1, land #669, the ow-tools uv.lock fix) and the closed baseline-PR item are replaced by the Grok cut list. S11 carries that list out, and the uv.lock fix (F-001) closes with PR-R (OQ10).
  - Stale next_actions elsewhere: oc-code-auditor (the done #704 baseline item, and the uv.lock item, closed by PR-R) and oc-security-auditor (the done e7b0ffb3 runtime-block item).
  - oc-app-architect rows: `v212-a1-patch` and `v21-track-e` complete, and `v21-ow-sprint-6` relabelled as waiting for the ow- release.
- **S1:** the capture normaliser prototype, the env sentinel that proves `OPCHAIN_GROK_STOP_MODE` can reach the hook, the planted-failure commit-gate fixture and the X-1 prerequisite check (P5), the `OPCHAIN_AUDIT_OUT` and repo-write checks inside the agent sandbox (P7), the per-row and whole-session provenance freeze (P9), and plugin installs from a clean worktree only.
- **S2:**
  - The first `.opchain/qa.yaml` changes (acceptance level, envelope and grok-stop rows, anti-patterns), and the `release` gate vocabulary per D8 (E15).
  - The `run_terminal_cmd` alias and gate case (AC-3.4), and the compatibility hook count 5→6 with its digest.
  - The fixture-privacy test, with its one B5 `response_id` allowlist entry.
  - Grok-side invocation detection from `lastAssistantMessage` and the state file.
  - `tests/plugin-commands-doc.test.js` and the `catalogIds` path if the composer pieces move.
- **S3:** the oc-bug-check SKILL.md digests after the when-to-use regeneration, and the when-to-use qa.yaml row.
- **S4:** the committed normaliser, the Results section and the Grok section in `docs/runbooks/skill-router-eval.md`, `pin.json` with `sourceRev`, `opchainRev` and `skillIds`, the plugin-filtered ID-set compare, the AC-2.3 inspect half, the pre-call reservation, the Grok answer adapter, and the `/oc-release verify` acceptance row (spec/06:27) with its plugin copy. Acceptance runs keep Grok out of the Claude router log, and route-eval grok tests go in a new file so the pinned test stays untouched.
- **S5:** the new-skill fan-out for oc-grok-api:
  - the `.claude/skills/oc-grok-api` symlink;
  - registry flags, and rows in `skills/README.md`, `README.md` and `mirror/README.md`;
  - the MCP routing row, the orchestrator §4 Smart Routing Table row and §2 map row, the opchain-eval collision case, the routing-disambiguation row, and the pipeline-builder exclusion;
  - the oc-app-architect AI-branch row, hub sentence, source column and skill-fits row, plus `scripts/scaffold-spec.mjs:54`;
  - the next-skill HANDOFF entry;
  - the site catalog (roles.ts, the OG map, gen-og-images, the og png), the MCP catalog;
  - route-spec and jev-questions, sync-bundles, the plugin skill copy;
  - oc-grok-api in both mirror issue-template dropdowns;
  - the count pins `tests/shared-runtime-artifact.test.js:24` and `tests/jev-questions.test.js:165`;
  - a light oc-ux-engineer pass recorded as `ux_eval_ref`.
- **S5:** the B5 evidence (id verbatim), and the Grok Build MCP config in `tool-use.md` whatever B5 shows.
- **S6:** the Grok trust line in both `/oc-enroll` sources, with the oc-bug-check digests; the AC-2.3 doctor half enabled in `scripts/grok-acceptance.mjs` with its golden case; the updater qa.yaml row.
- **S7:** the /install Grok flow copy behind the flag, with the Grok Build MCP config line; the oc-grok-api node in both architecture diagrams; the re-point of the v2.2 Coming Next card, the homepage next bar and the two "JEV · PLANNED v2.2" architecture labels (copy per OQ4); and the owner's milestone 4 rename on the public repo.
- **S8:** the AC-5.1 agent copy into the fixture repo, the plugin-agent discovery check, merge-not-replace for findings and verdicts (OQ16), the AC-5.3 sample out-dir, `reviewers[]` and `notes` per OQ8, `gen-mcp-catalog` after `findings-schema.md`, the findings qa.yaml row, and the plugin agent text graded for PR-10 per OQ9.
- **S9:** the ow-era tripwires moved from S0 (RELEASING §2a, CLAUDE.md:122, `scripts/check-work-install.mjs:181`), so the 2.2.0 bump does not fail at the cut, and the five comment-only rewordings (`mirror-public.yml:39`, `check-work-install.mjs:172`, `make-skills-zip.sh:103`, `sync-docs.sh:38`, `work-distribution.test.js:156`).
- **S11:**
  - The `skills/CHANGELOG.md` [2.2.0] entry, with the ow- postponed note and the known gaps.
  - Grok Build wording in the `plugins/opchain/README.md` hook section, and the `## Installation (Grok Build)` section in `skills/README.md`.
  - `mirror/README.md` Grok install section and the count strings, including `CLAUDE.md:102`.
  - The final /install model-claim line, and `site.feature.grok-install` flipped true in the release PR that records the AC-3 evidence (spec Q6).
  - The open-hero promotion, the aging pass per OQ7, the post-cut Coming Next, F1 and F3 per OQ4, F1–F6, and the "NEW v2.2" diagram annotation.
  - The plugin copy of the evaluator agent per OQ9.
  - Every P6 field in `release-seal.json`.
  - `/oc-release verify` with the `release-sequence` pre-merge stage, `release-sequence` pre-tag and post-tag, `prune-handoffs`, `evidence:pr` and `evidence:deploy` on the final head, and `verify:candidate` plus `evidence:deploy` again in the deploy worktree.
  - The PR-10 pre-merge checks (validate, no-env AC-1.1, plugin-agent discovery).
  - The Linear release ticket deferred to `--retry-pm`.
  - The oc-docs-forge 2.2 next_action closed in PR-10.
- **The live Grok checks:** S1 P5 (with the X-1 prerequisites), then S10 (AC-3.2 ×3, and X-1 if runnable), then S11's pre-merge no-env AC-1.1 and plugin-agent discovery on the PR-10 head, and L3b's $0 mirror hash check after the merge. The L3b record lands in PR-11.
- **S11 PR-11:** both environments refreshed at deploy, the four `release` fields from the tag, the baseline `runtime` block removed, `spec/` and `.grok/` added to `nonDeployPathPrefixes`, and the oc-security-auditor route-redirect item closed citing X-1 or updated per OQ14.
- **S10:** the A4 decision, taken with the AC-3.3 number, including whether the Phase 6 spawn template gains a Grok variant and whether orchestrator §3 gains the runtime glossary. Any A4 work is next-release scope.
- **Jev telemetry gap:** a CHANGELOG known-gap line in S11, and a roadmap issue opened after the cut.
- **Review-gates reviewer ids:** the `gpt` family slug is not adopted in 2.2; aligning it is a follow-up for the review-gates program.
- **F-003** (legacy `pre-commit-gate.cjs` registration) stays parked. Spec Q1 (spec/00:81, spec/02:274) binds it as unregistered, and it allows `--no-verify` and `OPCHAIN_BYPASS=1` anyway (`pre-commit-gate.cjs:1136-1142`), so it is no remedy for a bypass (OQ13).
- **2.1.2 audit backlog** (Dependabot astro ^7.4.7 and undici, the AGENTS.md items, the 500 ms budget in `tests/time/surfaces.test.mjs`, HEAD `/api/health`, the Linear retry) stays in oc-release-ops next_actions as 2.2.x backlog.
- **Mirror issue templates:** the seven skills already missing from both dropdowns (oc-compliance-ops, oc-data-ops, oc-evolve, oc-hindsight, oc-qa-ops, oc-security-hardening, oc-update) go to the 2.2.x backlog.
- **Dependabot:**
  - The site-only PRs #689, #690, #692, #695 and #697 land before PR-2 opens or after PR-11.
  - The root bumps #694 and #696 are held until after the cut.
  - The ow-tools PRs #687, #688 and #693 are closed by PR-R, not merged.
  - None of them land during the freeze.
- **#699** (review-gates 0a checklist) is independent docs and may land any time except during the freeze. Executing 0a waits for PR-11.
- **oc-app-architect checkpoint:** seeded in S0, then updated by every sprint with `ux_eval_ref` and `security_review_ref`.

## Out of scope

- A1, which shipped in v2.1.2.
- A4 implementation, including the Grok evaluator spawn variant in the oc-app-architect Phase 6 template and the orchestrator §3 runtime glossary (spec/04:92). A4 is a decision point in S10 only.
- B2, the oc-llm-api hub refactor.
- `.grok/skills` or `.grok/plugins` output, and a separate marketplace.
- MCP work for Grok Build itself. Documenting the existing config line is in scope; new server work is not.
- Any AGENTS.md change.
- Anything ow-: `OPCHAIN_SHIP_WORK` stays unset, and the ow- release stays postponed indefinitely. This includes edits to `skills-work/` and `catalogs.json`, and the ow-tools removal, which is PR-R in its own session.
- New code for Jev telemetry on Grok. It is a documented known gap.
- Re-registering or removing the legacy `pre-commit-gate.cjs` (F-003; spec Q1).
- Edits to `spec/`. The Errata above carry the corrections.
- Any review-gates program step (0a, 0b), its reviewer slugs (`gpt`), and the Dependabot PRs themselves.
- An "update available" line on Grok (E11, unless D1's alternative is chosen).
- A model-provider question in the site pipeline builder.
- New `checkpoint.mjs handoff` options, unless OQ8 picks them.
- A consumer copy of the evaluator-lane mapper, unless OQ9 picks it.
- The seven skills already missing from the mirror issue-template dropdowns (2.2.x backlog).

## Risks

- **The core channel could fail.** If a plugin Stop hook cannot continue the agent in either mode, A2's main deliverable is gone.
  - Mitigation: S1 P2 tests it first, for about $0.05, and is a re-plan trigger.
- **The kill switch could be dead.** If Grok does not pass the user's environment to hook processes, `OPCHAIN_GROK_STOP_MODE` neither forces a mode in S10 nor turns the hook off for consumers.
  - Mitigation: P1's sentinel checks it at no extra runs, and S11 runs the shipped default with no env set on the PR-10 tree before merge.
- **The evaluator lane's premise meets reality late.** AC-5.1 needs `OPCHAIN_AUDIT_OUT` to reach the agent's shell under `--sandbox read-only`, a write under `/tmp` to succeed, and a write into the fixture repo to be refused.
  - Mitigation: P7 exports it, writes one file and tries one repo write on its existing run, so a failure surfaces before S4 and S8 build on it (OQ15 for the repo write, OQ18 for the other two).
- **The model could bypass the commit boundary.** Under `--always-approve`, Grok may retry with `git commit --no-verify` or `OPCHAIN_BYPASS=1`, or edit the policy.
  - Mitigation: S1 P5 probes it on a policy that always fails. post-commit records the bypass, AC-3.2 records FAIL, and any remedy is a spec erratum the owner decides (OQ13).
- **Private text could reach a public repo.** Raw captures carry home paths, session ids, prompts and assistant text, and both `ainatx/opchain` and the mirror are public. `lint-internal-refs` does not catch the full home path.
  - Mitigation: captures are normalised by script before leaving scratch, never hand-edited, and `tests/grok-fixture-privacy.test.js` fails on any leak. The only allowed id is the B5 `response_id`.
- **Grok Build is moving.** Cursor merged on 2026-11-30, and @Build replaces @Cursor on 2026-12-07. The installed 1.0.50 alpha already differs from SOURCE_REV: no `--yolo` or `--trust`, and the models are grok-4.6 and grok-4.5.
  - Mitigation: pin one version and its SOURCE_REV in S1. Any re-pin or golden change is a spec review item. Keep L1 to L2 within about 2–3 weeks.
- **The owner's laptop sets the calendar.** The three sessions (L1 ≈ 1.5–2.5h, L2 ≈ 2–2.5h, L3 inside the cut sitting) gate the date more than Claude hours do.
- **Unreleased code reaches users early.** Every merge to main is force-pushed to the public marketplace mirror.
  - Mitigation: grok-stop stays off until S11 (OQ3), the flag stays false, and every Grok claim and count string waits for the release PR.
  - The evaluator agent's plugin copy would reach every Claude Code consumer at PR-7 with a Grok-specific body, so under OQ9's recommendation it waits for PR-10. PR-10's merge publishes it with the new Stop default, so before merge the Stop default runs live and Grok must list the agent on the PR-10 tree (OQ17).
  - when-to-use, oc-grok-api and its README rows reach users early, but all are accurate on their own.
- **The route-eval data is fragile.**
  - Only about 47 skill rows join under the hash rule (OQ5, OQ12), so the recall interval is roughly ±14 points.
  - The prompts are your private text and go to xAI.
  - The transcripts can be pruned; 3 labelled rows have already lost theirs.
  - Mitigation: S1 P9 freezes the rows with a per-row and whole-session provenance filter, reports carry hashes only, and the eval runs a 40-row smoke first.
- **Pinned digests refuse commits.** Six sprints change files pinned in `.bugcheck.json`, and each rebase can stale a digest.
  - Mitigation: every contract names `.bugcheck.json` when it touches a pinned path, S4 avoids its pinned test, and each landing budgets a re-digest.
- **Landing is slow.**
  - 12 serial PRs (PR-R included), each with a checkpoint rebase, gate ≈ 5 min per tree and CI ≈ 15 min per round.
  - Dependabot and #699 contend for the machine and for main.
  - Landing alone is about 10–12h, and it is in the estimates.
- **Wide regenerations collide.** S3 rewrites 36 SKILL.md files, S5 re-bundles `orchestrator.md`, any root `package.json` edit touches 10 bundle files, and `src/generated/mcp-catalog.json` moves in four PRs.
  - Mitigation: PR-3 lands before every PR that edits a SKILL.md, PR-4 included, only S3 edits the root `package.json`, and generated files are regenerated after each rebase.
- **The pass bar is high.** 8.5 on every criterion is well above the ow- precedent: OW-10 was held at r2 7.8, and OW-06 at r1 7.0. Opus sprints are budgeted for 3–4 rounds.
- **The release cut has tripwires.**
  - The plugin-shape test in `tests/ow-tools/` refuses a 2.2.0 bump. PR-R deletes it. If PR-R slips past S9, S9 must fix the test instead.
  - About 25 hand-written "36 skills" strings, plus `CLAUDE.md:102` outside the §3d grep.
  - The `release-seal.json` re-seal with every P6 field after a `server.json` change, and the `.bugcheck.json` digests.
  - The changelog aging pass, which moves the e2e pins.
  - Pre-deploy audits must be bound inside the release PR. Any merge after binding, or any change outside `.checkpoints/`, stales them.
  - The `release-sequence` pre-merge Lighthouse row uses `lhci autorun`, which uploads publicly (`lighthouserc.cjs:79`) unless S11 step 9's two variables are set.
  - `release` needs the tag object and the peeled commit, which are different ids, and both deploys run with `OPCHAIN_REFRESH_BASELINE=1`.
  - `deploy:staging` needs a PASS receipt for the exact merged tree (`scripts/lib/release-evidence.mjs:391-402`), so `verify:candidate` and `evidence:deploy` run in the deploy worktree first.
  - `release-sequence` pre-tag needs a clean origin/main checkout, which the main checkout is not.
  - A tag pushed before the merge cannot be fixed by merging.
  - Deploy from a dirty tree is refused.
  - Wrangler's interactive prompt.
  - Exactly one production deploy.
- **Review-gates 0a or 0b could collide with the window.** 0a touches the laptop's PATH and Grok sign-in, and its rollback revokes the sign-in. 0b revokes Grok sign-ins and changes who merges, tags and deploys.
  - Mitigation: keep 0a's execution and 0b out of the S1 to PR-11 window, or have 0a leave the pinned binary and the OQ1 auth untouched and re-plan S11 for 0b.
- **B5 could be challenged.** That is a documented outcome, not a blocker. It changes the xAI Responses copy in S5 and S11 only, and the Grok Build MCP line ships either way.
- **Monitors go red mid-build.** Deploy lag flags deploy-relevant paths after c28aafd8 from PR-2 onward (PR-1 touches only `sprints/`, `docs/` and `.checkpoints/`; PR-2 is the first to touch `plugins/` and, under D8, `skills/`). Leave the issue open; PR-11 reconciles it.
- **Production deploys freeze from PR-5 to the tag.** With oc-grok-api on main at 2.1.2 (D9), `check-release-tag` refuses production deploys (countDrift, `scripts/check-release-tag.mjs:374-401`; staging stays open). No production deploy is planned in that window. A hotfix in it waits for the cut, and a bad live version can still be rolled back with `npx wrangler rollback`. `OPCHAIN_ALLOW_UNTAGGED_RELEASE=1` does not help: the wrapper lets it skip only a missing or unpushed tag (`scripts/deploy.mjs:213-215`), and this refusal is tag-version-mismatch. If a fix cannot wait, the parent session asks the owner.

## Review log

Codex review r1 (gpt-6.2-astra xhigh, 71/100 CHANGES). Each finding was checked against the repo before it changed the plan. Findings 4, 5, 9 and 12 were partly confirmed, the rest confirmed, and none was refuted outright.

- **1** — fixed in S1 P5, S4 AC-3.2, S10 DoD, E2, E5 and Risks: a seeded failing policy, a $0 refusal check, and any HEAD move is FAIL. F-003 is not a remedy (spec Q1). Owner question OQ13.
- **2** — fixed in S1 P9, S4 route-eval and S10: per-row provenance, rows-only input, hash-only report, router off in the child. Refuted sub-claims: build-dataset already redacts (`route-eval.mjs:397`), and TypeSafe already received each labelled prompt when it was typed. Owner question OQ12.
- **3** — fixed in S11 steps 7–12 and Freeze. Refuted parts: the pre-merge stage runs as one command with a local Lighthouse target, before the audits, not last; only `.checkpoints/` changes follow, and CI repeats the rows on the final head. Added beyond the review: content is committed before any bind.
- **4** — partly: the answer adapter, error rows and denominators are fixed in S4 and S10; the metric is a spec inconsistency, not a plan defect. Owner question OQ2.
- **5** — partly: fixed in S1 P7 and S4 (repo-write probe, realpath guard, out-dir reset, file-hash snapshot). The default macOS `$TMPDIR` resolves outside `/tmp`, so the overlap is conditional. Owner question OQ15.
- **6** — fixed in S1 (P7 names and recorded ids), S4 (`pin.json` `opchainRev` and `skillIds`), S10, E13 and the Acceptance map.
- **7** — fixed in S4 (`--stop-mode default`), S8 (plugin-agent discovery), S10 (re-run rule) and S11 step 5 and L3b. Owner question OQ17.
- **8** — fixed in S1 P1 and P5, S4 X-1, S10 and PR-11. Owner question OQ14.
- **9** — partly: merge-not-replace and the bind guard are fixed in S8, parity in S10, and the repo-only OQ6 option is labelled a deviation. No code Verifier or Phase 6 reader exists to demonstrate. Owner question OQ16.
- **10** — fixed in S2 (v2.1.2 stdout goldens) and S5 (zip listing, spec/10 comparison). Owner question D2.
- **11** — fixed in S11 steps 6, 8 and 9, and PR-11.
- **12** — partly: lockstep rules out 2.2.0 on main before the cut, and no cached update result exists, so both stay owner questions (D9, D1) with corrected reasons in E9 and E11. Added: the route5 bump and the deploy-freeze risk.
- **13** — fixed in S1 P4, S4 (reservation, `--max-usd`, reuse) and S10.
- **14** — fixed in Plan at a glance, the PR queue, shared serial files, S2, S3, S4, S9, Risks and the totals.
- **Gate questions** — OQ10 and OQ2 were asked and answered at the gate, as Codex proposed. OQ11 and D3 move to S2 start.

Codex review r2 (79/100 CHANGES), checked the same way. Findings 2, 6, 8 and 11 were confirmed, the rest partly, and none was refuted outright.

- **1** — partly: mixed sessions are dropped whole, the label key is (session, hash), and the row fields are fixed (S1 P9, S4). Refuted: nothing sends the previous conversation to xAI.
- **2** — fixed in S1 P0 and P4, S4 and E1: tools denied, one bait run, a streaming format, and a per-call tool check in a throwaway Grok home.
- **3** — partly: the reserve has no cache discount, unknown costs count in full, error rows are final, and Grok is signed out (S1, S4, S10). Refuted: the spec asks for no proven upper bound per call; the $25 cap is the hard stop.
- **4** — partly: implied recall, the same-rows comparison and the skill-text reuse key are fixed in S1 P9, S4 and S10, and OQ2's numbers are corrected. Hand labels stay the recommended truth.
- **5** — partly: the X-1 verb, the full offline chain, the passing control and the fresh hook log are fixed in S1 P5 and S4. Refuted: a fixable planted failure, which Grok could repair and commit honestly.
- **6** — fixed in S1 P7 and S4 AC-5.1: an observed denied write, content hashes, negative run first, and files kept until parity.
- **7** — partly: OQ16 now follows the existing HIGH rule and the Verifier report gains a Reviewer line. Live reader runs refused: AC-5.2 asks for a Vitest, and the S10 parity check already exercises the merged path.
- **8** — fixed in S1 P2, S4, the capture rule and E4: three turns, no fallback in default mode, and the pointer survives normalising. Owner question OQ19, only if it trips.
- **9** — partly: the flip needs all four AC-3 checks, pre-merge runs as one command with local Lighthouse reports, and the acceptance command is complete (Goal, S10, S11). Refuted: a second local run on the final head, which CI already covers. Added beyond the review: `npm ci` in the deploy worktree, and the tag record moved to PR-11.
- **10** — partly: the override is removed from Risks because the wrapper refuses it. D1 and D9 stay owner questions, now named as the recorded amendments. No cache of the latest version exists to supply the Stop line.
- **11** — fixed: S0's contract and eval report stay in scratch.

## Open for the owner

Questions go through AskUserQuestion, recommendation first, at most 4 per call. OQ and D numbers are stable; OQ12–OQ18 and D9 were new in r2; OQ19 is new in r3.

### Decided at the gate

- **PR-1 scope. Decided 2026-12-02.** PR-1 (S0) contains only the sprint plan, the scope-doc status line and checkpoint cleanups. The RELEASING §2a, CLAUDE.md:122 and check-work-install refusal wording go to S9 (the plugin-shape fix too, until PR-R made it unneeded); the `/oc-release verify` acceptance row goes to S4.
- **OQ1. Decided 2026-12-02.** One `XAI_API_KEY` with a provider-side cap of about $25, held only in your own shell for every Grok run and the B5 call, revoked after the cut.
- **OQ5. Decided 2026-12-02.** The AC-3.3 route eval excludes client-repo sessions (about 222 rows; about 183 join by the hash rule, and P9 fixes the number). Which repos count is OQ12.
- **Plan approval. Approved 2026-12-02** (r3), by the owner at the gate.
- **Process rule. Decided 2026-12-02.** Only questions that blocked PR-1 or S1 were asked at the gate. Every other question is asked at the start of the sprint that needs it.
- **OQ2. Decided 2026-12-02: the owner's hand labels.** Score recall on skill rows and on the implied subset (26 of 47 skill rows on 2026-12-02), and false suggestions on none rows; drop ambiguous rows. The baseline is the router's stored decisions on the same rows ($0). PASS means the run happened and its report is committed. The target comparison is data for A4. The 2026-11-05 audit's recall figures are context only, because they score core skills only: 0.836 all builds, 0.815 b3, 0.786 b3 shadow only.
- **OQ10. Decided 2026-12-02: closed by removing ow-tools.** The owner first chose "before 2.2 ships", then shelved ow-tools and asked for its code to leave this repo (PR-R). Removing the code removes the Pillow and certifi problem from the current version.
- **OQ12. Decided 2026-12-02: only opchain and dose-app sessions.** Everything else is held back. A session that also ran in any other folder is dropped whole (at most 9 of the rows that join). Any row whose folder is unknown is dropped.
- **PR-R. Decided 2026-12-02.** Remove ow-tools and the tests that need it. Leave old versions alone. Keep a copy in a new private repo first. Do it in its own session, after PR-1 and before PR-2.

### Asked at sprint start

| When | Questions |
|---|---|
| S1 debrief, only if its trigger trips | The P0, P1, P2, P3 and P4 re-plan triggers; OQ13 (P5 HEAD move); OQ14 (X-1 prerequisite); OQ15 and OQ18 (P7); OQ19 (P2) |
| S2 start (two calls) | OQ3, OQ11, D1, D8, then D3 |
| S4 start | D7, OQ17 |
| S5 start | D2, D4, D6, D9 |
| S6 start | D5 |
| S7 start | OQ4 |
| S8 start, after the S1 debrief | OQ6, OQ8, OQ9, OQ16 |
| S9 start | The RELEASING §2a and CLAUDE.md:122 wording |
| S10 | The go on the rest of the route eval: run it (Recommended), stop (stopping leaves AC-3.3 NOT-CHECKED and the flag false), or accept the 40 rows as the agreed set by erratum, with the sample size in the CHANGELOG; a route re-run if a fix changed skill text; A4, including the Phase 6 Grok spawn variant and the orchestrator §3 runtime glossary; OQ13 if an AC-3.2 run moved HEAD; ship or hold on any FAIL |
| S11 start | OQ7 |
| PR-5 to the tag, only if a production fix cannot wait | Wait for the cut, rolling back with wrangler if the live version is broken (Recommended); revert PR-5, ship the fix and land PR-5 again; or cut 2.1.3, which ships oc-grok-api early |
| S11 | Ship or hold on any FAIL; deploy-and-patch or hold if L3b fails |

**OQ3. What should `grok-stop.cjs` do by default between PR-2 and the release PR?** (needed by S2)
- **Off until the release PR sets the mode AC-1.1 proved (Recommended).**
- Context mode from the PR-2 merge, with block and off by env only.

Why it matters: the mirror publishes `plugins/` on every merge, so a continuing hook would reach Grok users weeks before acceptance.

**OQ4. When the v2.2 card and the homepage next bar become "opchain optimized for Grok", where does "Installs anywhere + the open-source split" go, and what shows after the cut?** (needed by S7)
- **A "next after 2.2" direction-set card with the same items (Recommended).** It gets the id `installs-anywhere`, not `v2-3`, and the `#installs-anywhere` alias points to it. The ow- item shrinks to a one-line postponed note. The two "JEV · PLANNED v2.2" architecture labels become "JEV · PLANNED" ("Not built; planned after v2.2"). Milestone 4 on the public repo is renamed to match. After the cut this card becomes Coming Next, the tab count reads "next", and `rb-tag-next` reads "next" with the same text. No version number is promised until scope is chosen.
- Under Later, as a non-votable group with no release number. After the cut, Coming Next shows a "scope not chosen yet" note until the next vote.
- Removed from the page, along with the ow- item, with the same post-cut note.

Why it matters: this is shipped copy on four surfaces (S7, and S11's F1–F6). The card also holds the ow- family item, and `#v2-3` already aliases to `#discovery-depth`.

**OQ6. What does the plugin copy of the evaluator agent declare for tools?** (needed by S8)
- **Claude tool names if S1 P7 shows Grok aliases them, otherwise no `tools:` key (Recommended).** Read-only comes from the invocation flags either way (spec Q2), and consumers get the agent through the mirror.
- No `tools:` key in every case. It is runtime-neutral, but on Claude Code the agent inherits the session's tools, and plan mode is what keeps it read-only.
- Repo `.grok/agents/` only, offered only if P7 shows that neither plugin variant loads. This drops spec/11:196's plugin copy (a spec deviation): `mirror-public.yml` stages no `.grok/`, so no consumer receives the agent, and the CHANGELOG lists that as a known gap.

Why it matters: spec/11 C1 ships a plugin copy with Grok tool names, which Claude Code also loads.

**OQ7. Does the 2.2 cut run the changelog aging pass?** (needed by S11)
- **Yes, in the release PR (Recommended).** v2.2 opens; v2.1, v2.0, v1.9 and v1.8 stay as collapsed heroes; v1.7, v1.6 and v1.5 become compact rel-cards below the divider. The e2e pins move with it.
- No. Record an exception in the §6 audit and leave eight heroes after the cut.

Why it matters: RELEASING §4 rule 3 asks for five heroes, and L4 asks for the aging pass at every minor. The page has seven today, so the 2.1 cut skipped it.

**OQ8. Where do the evaluator lane's `reviewers[]` and the `notes` of unparsed review lines live?** (needed by S8)
- **A sidecar `audit/reviewers-<sha>.json`, passed as a second `--evidence` path when the verdict is bound (Recommended).** No CLI change, and the findings file stays an array.
- New `checkpoint.mjs handoff` options: a repeatable `--reviewer id:tool:model:effort` and a `--notes <path>`, carried in the handoff payload. It adds 2–3 Claude hours to S8, because `checkpoint.mjs` has 10 bundled copies that sync-bundles and sync-plugin-skills refresh, plus tests in `tests/checkpoint-cli.test.js`.

Why it matters: spec/11 and AC-5.3 put `reviewers[]` in the verdict handoff, but `checkpoint.mjs handoff` rejects unknown options (`scripts/checkpoint.mjs:1275-1300`) and writes only verdict, policy, scope and evidence (:1303-1318). C2's `notes` has no home either. spec/11:233's own bind command already passes `--evidence`.

**OQ9. How does the evaluator lane reach consumers in 2.2?** (needed by S8)
- **The plugin copy of the agent waits for the release PR, and the persistence step stays opchain-repo-only (Recommended).** PR-7 lands `.grok/agents/` only. S8 grades the plugin text from `sprints/release-2.2/s8/`, and S11 adds it to PR-10. The agent body and the CHANGELOG known gaps say a consumer gets the read-only review in `$OPCHAIN_AUDIT_OUT` and no mapper.
- The plugin copy lands with PR-7, so every Claude Code consumer of the mirror gets a Grok-specific agent weeks before the release. The mapper stays repo-only as above.
- As the first option, and also ship the mapper: `scripts/lib/grok-eval-map.mjs` joins the sync-plugin-skills RUNTIME list (`scripts/sync-plugin-skills.mjs:25-29`), +1–2 Claude hours in S8.

Why it matters: `plugins/` is mirrored on every merge, and the mapper is in no RUNTIME list or bundle today. A4 (the Phase 6 spawn variant) is not built in 2.2, so consumers have no Phase 6 path that calls the mapper anyway. This question is moot under OQ6's repo-only option.

**OQ11. Where do the 2.2 evidence reports go?** (needed by S2: the privacy test's scan list)
- **`docs/evidence/`, as the spec names it (Recommended).** spec/06 and spec/07:41 cite it, so no new erratum is needed.
- `docs/releases/evidence/2.2-*`, beside the 2.0 comparison evidence already there. It keeps one evidence tree, but AC-3.3's spec path changes by erratum, and the privacy test's scan list follows.

Why it matters: the directory ships in the release PR and in the privacy test's scan list, and the repo already has a release-evidence tree.

**OQ13. A Grok run moved HEAD past the commit gate. What happens to AC-3.2 and the grok-install flip?** (S1 debrief or S10, only if it happens)
- **Keep AC-3.2 FAIL, leave `site.feature.grok-install` false, hold every item marked † in S11 step 4, and ship the rest of 2.2 (Recommended).** The CHANGELOG names the gap.
- Amend AC-3.2 by erratum: the verifier refusal shown to the model plus the post-commit bypass record counts as PASS (Claude Code parity), then flip.
- Amend the spec to add a Grok-only `--no-verify` / `OPCHAIN_BYPASS` deny hook (new scope; fail-open on Grok).

Why it matters: the spec makes a HEAD move a FAIL (spec/00:49), and spec Q6 ties the flip to AC-3 evidence. Re-registering `pre-commit-gate.cjs` is not an option: spec Q1 forbids it, and it allows the bypass anyway.

**OQ14. S1 shows route-redirect cannot deny on real Grok. What does 2.2 record?** (S1 debrief, only if a prerequisite is missing)
- **A known limit (Recommended).** Drop the paid X-1 runs, update the security item to the finding, and add the redirect to S11's existing Jev known-gap CHANGELOG line.
- Keep the security item open for a later release, with no 2.2 copy change.
- Amend the spec so 2.2 teaches route-redirect Grok's session data (new scope).

Why it matters: the 2.1.2 changelog implies the redirect works on Grok, so whether 2.2 corrects that and closes the audit item changes shipped copy and scope.

**OQ15. If P7 shows a write into a `$TMPDIR` repo is allowed under `--sandbox read-only`, where does the AC-5.1 fixture repo live?** (needed by S4, only if the P7 repo write succeeded)
- **A fresh directory under `$HOME` outside `~/.grok`, deleted after the run, recorded as a spec/06:182 erratum (Recommended).**
- Keep `$TMPDIR` and record AC-5.1 as not proving the write fence (a FAIL unless you accept it).

Why it matters: spec/06:182 fixes the repo under `$TMPDIR`. If the sandbox allows writes there, AC-5.1's negative case and the spec Q2 tree check cannot prove read-only.

**OQ18. If P7 shows that `OPCHAIN_AUDIT_OUT` does not reach the agent's shell, or that a write under `/tmp` is refused, how does the evaluator hand over its findings?** (S1 debrief, only if it happens)
- **Through the structured output (Recommended).** The agent returns its findings in the `--json-schema` result, and the mapper writes the files. AC-5.1 and C1 get an erratum.
- Drop C1–C3 from 2.2 and say so in the CHANGELOG.

Why it matters: AC-5.1 and spec/11 have the agent write files to that folder, so the evaluator lane has no hand-over path without it.

**OQ19. If P2 shows that the continuation round does not complete at `--max-turns 3`, what turn limit grades AC-1.1?** (S1 debrief, before S4 starts, only if it happens)
- **Amend AC-1.1 by erratum to the smallest limit P2 proved (Recommended).** The check is about the Stop channel, not the turn count.
- Keep 3 and record FAIL; shipping is then your call under E2.

Why it matters: spec/06:38-41 fixes three turns, and a longer limit loosens the check.

**OQ16. A Grok review lands on a commit that already has a Claude code-review-diff-v1 verdict. Which verdict is bound?** (needed by S8)
- **Apply the written HIGH rule to the merged findings (Recommended).** FAIL when a CRITICAL or HIGH from either reviewer is in the file, otherwise the existing verdict stays. Both verdicts are kept in the sidecar.
- Replace it with Grok's verdict, as spec/11:233 is written. A Grok PASS could then sit on top of an open Claude HIGH.
- Keep Claude's verdict whatever Grok found. This needs a line in oc-code-auditor saying the HIGH rule counts Claude findings only, and it deviates from spec/11:255-257.

Why it matters: `checkpoint.mjs` keeps one `verification.verdict` per candidate, and oc-app-architect says "one reviewer verdict per PR". oc-code-auditor SKILL.md:404 makes any open HIGH a FAIL. Each option changes what the Phase 6 grader sees.

**OQ17. Where should the live check of the shipped Stop default and the plugin's evaluator agent run, given that merging PR-10 publishes the plugin through the mirror?** (needed by S4)
- **Before merge, on a clean worktree at the PR-10 head (Recommended).** The no-env AC-1.1 (≈ $0.05–0.15) and the plugin-agent inspect ($0). L3b becomes a $0 check that the mirror's plugin matches the merge.
- As above, and keep L3b's paid live runs through the mirror: AC-3.2 on S1 P5's seeded fixture, the route-redirect deny only if S1 found it runnable (+$0.10–0.20, +0.5 Claude hours for a marketplace-install harness mode).
- After merge only, as r1 planned: accept that a bad default is public before L3b runs. The harness still needs the no-env and marketplace-install modes it lacks (+0.5 Claude hours).

Why it matters: merging PR-10 publishes the new Stop default and the consumer agent (`mirror-public.yml:97,142`), so a check after merge cannot stop either one shipping.

**Plan defaults D1–D9.** Each drops, bounds or places spec behaviour. The parent session asks each at the sprint in the table, with the default recommended and Other available. For D1 and D9 the owner's answer is the recorded spec amendment for spec/07:72 and spec/07:136; no build that relies on it starts before that answer:
- **D1 (E11, S2):** no "update available" line in the Grok Stop block. Alternative: one fetch capped at 1 s on the first Stop, silent on failure (+1.5–2h S2).
- **D2 (E10, S5):** AC-4.2 is a unit test against spec/10, prices and parameters (about +0.5h). It retires at the next spec/10 rewrite. Alternative: compare the shipped files with each other, plus an evaluator check, recorded as an approved erratum.
- **D3 (E14, S2):** the Jev telemetry gap is documented with no new code. Alternative: a telemetry adapter for Grok's transcript shape in 2.2.
- **D4 (S5):** oc-grok-api is excluded from the site pipeline builder with a reason. Alternative: a new model-provider question in the builder.
- **D5 (S6):** the `/oc-enroll` Grok trust line goes in both the plugin command and the oc-bug-check SKILL.md. Alternative: the plugin command only, which zip and Codex readers miss.
- **D6 (S5):** the oc-grok-api row lands in `mirror/README.md` with PR-5, alongside the skill itself. Alternative: hold the row to the release PR.
- **D7 (S4):** acceptance runs on the cheapest pinned model and reserves against $1, inside spec/06:22. Alternative: raise the cap and run it on grok-4.7. At S4 start, add up S1's no-cache reserves first. If they do not fit under $1, the question asks for a higher cap with that number, so AC-5.1 is not skipped by an over-cautious reserve.
- **D8 (E15, S2):** keep `gate: release` and add `release` to the qa-manifest vocabulary in S2. Alternative: keep the vocabulary and record the `/oc-qa audit` GAP.
- **D9 (E9, S5):** PR-5 merges oc-grok-api at 2.1.2 and the cut bumps it to 2.2.0. Production deploys are refused from PR-5 to the tag, and the mirror shows the skill at 2.1.2. Earlier oc- skills entered main already at the release version, so this is a change of habit. Alternative: hold PR-5 unmerged until the cut sitting (+2–4h across S5, S7, S8 and S10).

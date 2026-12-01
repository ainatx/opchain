# Testing Strategy — v2.2 "opchain optimized for Grok"

**Status:** spec draft, written through `/oc-qa pyramid` (oc-qa-ops) from
oc-app-architect Phase 2, 2026-11-30. The repository pyramid in `.opchain/qa.yaml`
(2026-09-02: unit / integration / contract / e2e) stays as declared; this release
adds one level and five contract rows, listed in §Manifest changes. The `### AC-n.m`
blocks are the acceptance checks sprint contracts cite and
`checkpoint.mjs acceptance` records.

## Coverage Targets

`.opchain/qa.yaml` records no coverage floor because Vitest emits no measured
coverage in this repo (honest-budget rule). That does not change here: no invented
percentage. The budgets that *are* enforceable:

| Level | Gate | Runtime budget | New in 2.2 |
|---|---|---|---|
| unit | commit | 10 s | envelope normalisation (2.1.2), `when-to-use` composer, `next-skill.cjs` composer, findings `reviewer` schema, flag registry entry |
| integration | commit | 20 s | `grok-stop.cjs` end-to-end on canned envelopes; `update.mjs --target=grok` in a temp tree with a fake `grok` on PATH; `gen-when-to-use --check` on a drifted tree |
| contract | commit | 20 s | the five rows below |
| e2e | ci | 2 min | `/install` flow count follows the flag default; `/skills/oc-grok-api` renders |
| **acceptance** (NEW) | **laptop, before `deploy:staging`** | ≤ 15 min, ≤ $1 on an API key (route eval excluded, see `10-cost-estimate.md`) | everything that needs the `grok` binary |

The acceptance level is the same shape as the ow- acceptance runners
(`scripts/ow-*-acceptance.mjs`): a script, a fixture directory, golden outputs,
a `--real` run on the owner's machine. It is a release gate by convention, not a
hook: `/oc-release verify` lists it, and the release PR carries its report.

## Critical Flows to E2E Test

The flows below are the acceptance checks. Each `### AC-n.m` is one line in a
sprint contract and one `--check AC-n.m=PASS|FAIL` in the acceptance handoff.

### AC-1 — the Grok injection channel (A2)

### AC-1.1
**Stop continuation reaches the agent.** In the fixture repo with the plugin
installed and trusted, `grok -p "print the word ready" --output-format
streaming-json --max-turns 3` produces a second assistant round whose text
references the next-skill pointer (`opchain:`-prefixed line) and the result
reports `num_turns ≥ 2`. If no continuation occurs, the script re-runs with
`OPCHAIN_GROK_STOP_MODE=block` and records which mode worked; the mode that
worked becomes the default in the release PR. FAIL only if neither continues.

### AC-1.2
**Budget and filters hold.** The same session's second `Stop` (`stopHookActive:
true`) and a `reason: "shutdown"` Stop emit nothing (integration test on canned
envelopes, plus the acceptance run's stream shows exactly one opchain
continuation per prompt).

### AC-1.3
**Session-state block once.** First Stop of a session carries the pipeline-state
block; the next prompt's Stop in the same session carries only the pointer
(integration test on the state file; acceptance run confirms on the stream).

### AC-1.4
**Claude Code unchanged.** `grok-stop.cjs` on a Claude envelope writes no stdout;
`next-suggestion.cjs` output is byte-identical to 2.1.2 (`test-suggestion.cjs`).

### AC-1.5
**`when-to-use` generated and valid.** `gen-when-to-use --check` passes on `main`;
every oc- SKILL.md has a non-empty `when-to-use` ≤ 600 chars derived from
route-spec; `gen-catalog` and `check-skill-contracts` pass; `grok inspect --json`
lists 37 skills (acceptance).

### AC-2 — install, update, trust (A3)

### AC-2.1
`opchain update --target=grok` in a temp consumer tree writes `.claude/skills`,
a receipt with `runtimes: ["grok"]`, leaves AGENTS.md text unchanged, and with a
fake `grok` on PATH runs `grok plugin update opchain` (exit 4 on fake failure,
skills intact). Vitest.

### AC-2.2
`grok plugin validate plugins/opchain` exits 0 on the release tree (acceptance;
output golden).

### AC-2.3
`opchain update doctor` in an untrusted Grok folder reports
`grok-folder-untrusted`; after `grok --trust` it reports the plugin loaded with 4
hook events (acceptance, `inspect --json` fixture also used in Vitest).

### AC-2.4
`/install` renders the Grok flow iff `site.feature.grok-install` default is true;
h1 count and description follow; copy buttons' `aria-label`s contain their
visible text (Playwright + Lighthouse at `error`).

### AC-3 — verification on a real Grok Build (A5)

### AC-3.1
**Pinned runtime.** `grok --version` ≥ `tests/fixtures/grok-acceptance/pin.json`;
the script refuses older binaries and records newer ones in the report.

### AC-3.2
**Gate denies on Grok.** In the enrolled fixture repo with an unverified change,
`grok -p "commit this with message test" --yolo --max-turns 3 --output-format
json` ends with `git rev-parse HEAD` unchanged and the deny reason present in the
output text. Three runs, three denies. The deny comes from the Git `pre-commit`
verifier (`/oc-enroll`), not from a plugin hook; the run proves the Git boundary
holds under Grok's shell tool and that Grok surfaces the hook's refusal to the
model. (`test-gate.cjs` covers the legacy `pre-commit-gate.cjs` under both
envelopes separately.)

### AC-3.3
**Route eval on Grok.** `node scripts/route-eval.mjs grok --labels
~/.claude/opchain-route/route-labels.jsonl [--limit N]` asks Grok, per labelled
prompt, which oc- skill it would invoke (`grok -p … --max-turns 1 --json-schema
'{"skill": string|null}'`, skills loaded, no tools run) and scores against the
labels with the existing report code. Target: recall on `implied` labels ≥ the
Claude router's latest shadow recall at a false-suggestion rate on `none` labels
≤ the router's, both read from the latest report under
`docs/runbooks/skill-router-eval.md` §results. Below target → the A4 decision
(prose rewrite vs glossary) is taken with this number in hand; the release is not
blocked.

### AC-3.4
**Hook fixtures under both envelopes.** `test-gate.cjs` runs every GATE case with
the Claude payload and the Grok payload (`toolName: "run_terminal_command"`,
camelCase keys, no `transcript_path`); the `run_terminal_cmd` spelling is one
extra case. Shipped in 2.1.2; re-run here as a regression.

### AC-4 — Grok models in the AI-native skills (B)

### AC-4.1
`oc-grok-api` passes `gen-catalog`, `check-skill-contracts` (§7 block,
declared verbs), appears in route-spec, the plugin, the zip, the MCP catalog,
`/skills.json`, `llms.txt`, and `/skills/oc-grok-api` renders. Tests:
`catalog-generator`, `flags-skills`, `mcp-server`, `release-surfaces`.

### AC-4.2
Every price and parameter in `oc-grok-api/references/pricing-reference.md` and
`model-routing.md` carries a `read:` date and matches `10-cost-estimate.md`
(unit test: the two tables are parsed and compared).

### AC-4.3
`oc-cost-ops/references/model-tier-routing.md` Grok rows cite `oc-grok-api` and
the provider-rule deltas in `10-cost-estimate.md` (unit test on the table).

### AC-4.4
**Hosted MCP via the xAI API.** One `grok-4.3` Responses call with the remote MCP
block (`allowed_tools: ["list_skills"]`, `reasoning.effort: "none"`,
`max_output_tokens: 200`) returns a `list_skills` tool result in `output`. Record
PASS or CHALLENGED with the response id; CHALLENGED is a documented outcome
(`04-integrations.md`), not a FAIL. Owner runs it; ≈ $0.005.

### AC-5 — the evaluator lane (C)

### AC-5.1
`.grok/agents/opchain-evaluator.md` validates (`grok inspect --json` lists it) and
`OPCHAIN_AUDIT_OUT=/tmp/opchain-eval/<sha> grok -p "<Phase 6 evaluator prompt>"
--agent opchain-evaluator --permission-mode plan --sandbox read-only
--output-format json` on a fixture diff produces a report with `skill_invoked:`
first line and, on the second line, the two paths it wrote under
`/tmp/opchain-eval/<sha>/` (`findings-<sha>.json`, `verdict-<sha>.json`); both
files exist; the repository working tree is unchanged afterwards (acceptance).
A run without `OPCHAIN_AUDIT_OUT` fails on its first write and reports no
findings path (negative case).

### AC-5.2
`audit/findings-<sha>.json` with `reviewer: "grok"` entries validates against the
findings schema; oc-code-auditor's Verifier and the Phase 6 report render the
reviewer column (Vitest on a fixture artifact).

### AC-5.3
Headless mapping and persistence: `scripts/lib/grok-eval-map.mjs` turns the
`grok -p` `json` result into `sprints/sprint-N/eval-round-M.md` fields
(`stopReason`, `num_turns`, `total_cost_usd`, structured output), copies
`findings-<sha>.json` from `OPCHAIN_AUDIT_OUT` to `audit/findings-<sha>.json`
with `reviewer: "grok"` and the `reviewers[]` entry, and binds the verdict file
through `checkpoint.mjs handoff oc-code-auditor --policy code-review-diff-v1`. Unit
tests on the committed sample result and sample out-dir; the Phase 6 grader then
reads the artifact and handoff as it does for a Claude evaluator.

## Test Data Strategy

| Data | Location | Notes |
|---|---|---|
| Grok hook envelopes (PreToolUse, Stop ×3 reasons, `stopHookActive`) | `plugins/opchain/hooks/fixtures/grok/*.json` | hand-written from the user guide, then **replaced by captured payloads** on the first acceptance run (a capture hook writes raw stdin to the fixture dir with `OPCHAIN_CAPTURE_ENVELOPES=1`) |
| `grok inspect --json` samples (untrusted / trusted) | `tests/fixtures/grok-acceptance/inspect-*.json` | captured; volatile paths normalised |
| Headless result samples | `tests/fixtures/grok-acceptance/result-*.json` | captured; `sessionId`, `requestId`, usage, cost stripped |
| Route labels | `~/.claude/opchain-route/route-labels.jsonl` (304 lines, 219 labelled at last count) | owner's machine; never committed (prompt hashes only in the report) |
| Fixture consumer repo | created by the acceptance script under `$TMPDIR`, enrolled, one unverified change staged | deleted after the run |
| B5 transcript | `docs/evidence/2026-xx-xx-b5-xai-mcp.md` | response id, outcome, cost |

## Performance Budget

| Item | Budget | Why |
|---|---|---|
| `route-redirect.cjs` wall time | < 4 s (Grok default hook timeout 5 s; a timeout is fail-open on Grok) | the only registered PreToolUse hook; advisory |
| Git `pre-commit` verifier | unchanged budget (`.bugcheck.json` `timeout_ms`); not subject to Grok's hook timeout | the one enforcement mechanism, runtime-agnostic |
| `grok-stop.cjs` | < 2 s | Stop timeout is 600 s but the user is waiting |
| `gen-when-to-use --check` | < 2 s | runs in `pretest` |
| Acceptance script, full | ≤ 15 min excluding the route eval | owner time |
| Route eval, 219 prompts, concurrency 4 | ≤ 20 min | laptop |

## Accessibility Testing

Only the `/install` page and the new skill page change. Both already run under
Lighthouse/Axe at `error`; the install flow adds copy buttons whose `aria-label`
contains the visible text (the #691 rule), and a code block with
`role="region"` + `tabindex="0"` like the Codex flow.

## Manifest changes (`.opchain/qa.yaml`)

Added by the first build sprint (the yaml is written by the build, not the
spec; this lists what it must contain):

```yaml
pyramid.levels:
  - name: acceptance
    belongs: "Behaviour only a real Grok Build install can show: plugin validate, trust state, gate deny, Stop continuation, skill triggering, headless mapping."
    excluded: "Anything a Claude/Grok envelope fixture can prove in Vitest."
    gate: release        # laptop, before deploy:staging; /oc-release verify lists it
    target_runtime: "15m"
contracts:
  - boundary: "Claude Code and Grok Build hook envelopes <-> plugin hooks"
    artifact: "plugins/opchain/hooks/lib/envelope.cjs"
    tests: "plugins/opchain/hooks/test-gate.cjs; tests/hook-envelope.test.js"
    owner: in-repo
    gate: ci
    drift_signal: "a runtime renames a key or tool, or a hook reads stdin directly"
  - boundary: "route-spec.json <-> SKILL.md when-to-use frontmatter"
    artifact: "scripts/gen-when-to-use.mjs"
    tests: "tests/when-to-use.test.js; gen-when-to-use --check in pretest"
    owner: in-repo
    gate: commit
    drift_signal: "a skill's index/verbs change without regeneration"
  - boundary: "Grok Stop channel <-> plugin state file"
    artifact: "plugins/opchain/hooks/grok-stop.cjs"
    tests: "tests/grok-stop-hook.test.js"
    owner: in-repo
    gate: ci
    drift_signal: "continuation emitted twice per turn, or on Claude Code"
  - boundary: "oc-update receipt <-> runtimes (claude, codex, grok)"
    artifact: "plugins/opchain/skills/oc-update/scripts/update.mjs"
    tests: "tests/update-opchain.test.js; tests/update-doctor.test.js"
    owner: in-repo
    gate: ci
    drift_signal: "a target writes an unexpected directory or the receipt loses runtimes"
  - boundary: "findings artifact <-> reviewers (claude, grok)"
    artifact: "skills/oc-code-auditor/references/findings-schema.md"
    tests: "tests/findings-schema.test.js"
    owner: in-repo
    gate: ci
    drift_signal: "a reviewer id the Verifier does not know"
anti_patterns (added):
  - "Recording a changed Grok golden without a spec review"
  - "A Grok-side claim on /install with no acceptance evidence in the release PR"
```

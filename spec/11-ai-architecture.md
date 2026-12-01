# AI Architecture — v2.2 "opchain optimized for Grok"

**Status:** spec draft (oc-app-architect Phase 2 AI-app branch), 2026-11-30.
Produced in place of the `oc-claude-api` handoff: this release's AI work *is* the
new provider hub, so there is no Claude routing to pull. Model facts: docs.grok.com
read 2026-11-30 (see `04-integrations.md` header), the May-15-2026 migration guide,
and xAI's `grok-build-0.1` news post. **Unverified** marks what no primary page
stated.

## Model Selection

### `oc-grok-api` — a sibling of `oc-claude-api`, not a child

Same shape, same place in the pipeline, other provider. The two hubs sit side by
side under the AI-App Branch; the provider is decided first, then the hub owns
routing for its provider. The provider-neutral `oc-llm-api` refactor (B2) is
deferred (scope §4), so no skill routes *through* a hub to the other.

```
oc-app-architect Phase 2 ── "AI app?" ──┬── Claude / Anthropic / unspecified ──► oc-claude-api
                                       └── Grok / xAI / "grok-4.7" / "Grok Build model" ──► oc-grok-api
                                                 │ routing → its checkpoint key_decisions
                                                 ▼
                       oc-agent-forge (topology) ── reads routing from whichever hub applies
                       oc-cost-ops (tier rows)   ── cites the hub's pricing-reference
```

Frontmatter (lockstep 2.2.0; mirrors `oc-claude-api`):

```yaml
name: oc-grok-api
displayName: OC · Grok API
phases: [build, ai-native]
triAgent: false
tryable: true
commands:
  - /oc-grok-api
  - /oc-grok-api migrate
  - /oc-grok-api cache-audit
  - /oc-grok-api tool-use
  - /oc-grok-api cost
description: >
  Build, debug, and optimize apps on the xAI API (Grok models, Responses API).
  Apps built with this skill set prompt_cache_key, allowed_tools on every remote
  MCP block, and an explicit max_output_tokens from the first commit. Also
  migrates xAI API code across the May-15-2026 retirements. Use for
  /oc-grok-api, "xAI API", "Grok API", "grok-4.7", "grok-4.3", "grok-build-0.1",
  "Responses API", "prompt_cache_key", "reasoning effort", "remote MCP tool",
  "x_search", "xAI batch". For Claude models use oc-claude-api.
governance: { breaking_change_policy: skills/CHANGELOG.md, owner: opchain }
```

`when-to-use` is generated like every other skill's. Verbs declared here are the
ones `check-skill-contracts` will require every citing file to use.

References (`skills/oc-grok-api/references/`): `model-routing.md`,
`pricing-reference.md` (dated snapshot), `responses-api.md`, `prompt-caching.md`,
`tool-use.md` (functions + server-side + remote MCP), `migration-playbooks.md`,
plus the bundled `orchestrator.md` and `checkpoint-protocol.md`.

### Current models (snapshot 2026-11-30)

| Model | ID | Context | In / cached / out per 1M | Effort | Use for |
|---|---|---|---|---|---|
| Grok 4.7 | `grok-4.7` (alias `grok-4.7-latest`) | 500k; ≥200k requests billed 2× | $2.00 / $0.50 / $6.00 | `low` `medium` `high`* `xhigh`; never off | spec, architecture, audit, migration, LLM-judge, agentic loops; "for everything else, including code" per xAI |
| Grok 4.3 | `grok-4.3` | 1M; ≥200k billed 2× | $1.25 / $0.20 / $2.50 | `none` `low`* `medium` | routing, classification, extraction, bulk, cheap tool loops; the only model that runs with reasoning off |
| Grok Build 0.1 | `grok-build-0.1` (alias `grok-code-fast-1`) | **unverified** (gateway: 256k) | $1.00 / **unverified** / $2.00; **public beta** | **unverified** | code generation inside an agentic harness (Grok Build, Cursor, OpenCode …); ships with a `beta` tag |

\* default. Not routed to: `grok-4.6`, `grok-4.5`, `grok-4.20-*` (prior generation or
multi-agent variant), `grok-imagine-*`, `grok-voice-*`. `grok-4.7-fast` exists only
inside Grok Build / Cursor, not on the public API.

**Accuracy contract** (same wording pattern as `oc-claude-api`): model ids,
prices and parameters come from `references/pricing-reference.md` with its
`read:` date; when in doubt, query `GET https://api.x.ai/v1/models` (and
`/v1/language-models` for per-model prices and modalities, **unverified** field
names) rather than invent. No Claude Code built-in skill exists for xAI, so the
reference files are the only local source.

### Decision table by build phase

| Phase / task | Model | Effort | Why |
|---|---|---|---|
| Discovery / spec authoring | `grok-4.7` | `high` | depth; cannot be cheaper on 4.7 |
| Architecture design | `grok-4.7` | `xhigh` | trade-off reasoning |
| Build / codegen | `grok-build-0.1` (beta) → fallback `grok-4.7 medium` | — | the model Grok Build runs; fallback until GA |
| Reverse-spec / doc generation | `grok-4.3` | `medium` | throughput, 1M context |
| Code audit / bug-finding | `grok-4.7` | `high` | recall |
| Model migration | `grok-4.7` | `high` | breaking-change classification |
| Classification / routing | `grok-4.3` | `none` | cheapest; reasoning off |
| Extraction / label-gen | `grok-4.3` | `none` or `low` | volume |
| Bulk summarization | `grok-4.3` + Batch | `low` | −20%, ≤ 24 h |
| LLM-as-judge | `grok-4.7` | `high` | grader ≥ model under test |
| Overnight autonomous run | `grok-4.7` | `xhigh` | no Fable-class tier exists |

### Routing rules (the Grok deltas from `oc-claude-api`'s rules)

1. **Effort is the lever, and `none` is a 400 everywhere but 4.3.** A "turn
   reasoning off to save money" change is only valid on `grok-4.3`.
2. **One `prompt_cache_key` per conversation, same model.** Caches are per
   server; the key routes repeats to the same server. A mid-conversation model
   switch forfeits the prefix as on Claude. For a cheap sub-task, make a second
   request with its own key, not a model switch on the main loop.
3. **Set `max_output_tokens`.** The default is 128,000 visible tokens; reasoning
   tokens bill as output on top.
4. **Watch 200k.** At ≥200k prompt tokens the whole request is billed 2×. Compact
   or split before that line.
5. **Pass reasoning items back unchanged** (or use `previous_response_id`): edited
   or truncated `encrypted_content` is a 400.
6. **`allowed_tools` on every remote MCP block.** `require_approval` is
   unsupported; the list is the only control over what the model can call.
7. **Don't downgrade silently** (inherited): a tier change is a recommendation
   the user accepts and `eval_scores` confirm.

## Prompt Architecture

- **Responses API only**, never Chat Completions, for new code: `previous_response_id`
  (30-day retention), `function_call_output`, `text.format`, `include`,
  `prompt_cache_key`, server-side tools and `mcp` are Responses features.
- **System prompt as `instructions`** on the first call; subsequent calls use
  `previous_response_id` and may not re-send `instructions` (the two cannot be
  combined). Long, explicit, tool-naming prompts suit the model (scope §3 A4).
- **Tool loop** (`/oc-grok-api tool-use`): one request per round, every
  `function_call_output` for the round in one `input` array, `parallel_tool_calls`
  default on, `tool_choice: "required"` only for the first forced call; function
  `parameters` root must be an object; schemas are strict always.
- **Structured outputs**: `text.format: {type: "json_schema", name, schema,
  strict: true}`; schema rules in `04-integrations.md`. Use for every
  extraction/classification phase so the cheap `grok-4.3 none` path returns typed
  data.
- **Server-side tools** are a cost line, not free: `web_search` $5/1k calls,
  `code_interpreter` $5/1k, `x_search` $5/1k posts; `/oc-grok-api cost` counts
  them from `usage` and the output items.

## Context & Retrieval

Retrieval design stays with `oc-rag-forge`, which is **not** changed in 2.2 (scope
§4 lists B1, B3, B4, B5 only). A Grok-backed RAG app takes `oc-grok-api`'s model
routing for the generation step and `oc-rag-forge`'s retrieval design unchanged;
xAI's collections search (server-side, $2.50/1k) is noted as an option in
`tool-use.md`, not designed here.

### `oc-agent-forge/references/grok-runtimes.md` (B4)

Grok has no Agent SDK. One reference doc maps agent-forge's concepts:

| agent-forge concept | Grok equivalent | Verified |
|---|---|---|
| Harness loop | Responses API loop with `previous_response_id` + `function_call_output` | yes |
| Subagent | Grok Build custom agent (`.grok/agents/*.md`: `name`, `description`, `tools`, `permissionMode`, `mcpInheritance`) spawned by the parent, or a separate Responses conversation with its own `prompt_cache_key` | yes |
| Tool budget | `max_tool_calls` (response field) and `--max-turns` headless | partly (`max_tool_calls` is in the Responses spec; semantics unverified) |
| Headless runner | `grok -p … --output-format json \| streaming-json`, exit 0/1/130/143 | yes |
| ACP / stdio agent transport | `grok agent stdio` | **unverified**; the doc says so until A5 observes it |
| Remote tools | `{"type":"mcp", …, "allowed_tools": […]}` | yes |

## Eval Plan

- **A5 route eval on Grok** (AC-3.3) is the one eval this release runs: skill
  triggering from `description` + `when-to-use`, scored against the Jev labels.
  Target and procedure in `06-testing.md`. The result also decides A4.
- **`oc-grok-api` itself** carries no goldset in 2.2; `oc-prompt-ops` is not
  modified (scope). A later release can register the skill's examples with
  `/oc-prompt goldset`.
- **Evaluator-lane parity (C)**: one fixture diff reviewed by the Claude
  evaluator and by `.grok/agents/opchain-evaluator.md`; the report lists both
  reviewers' findings. No score target: this is a mapping check, not a model
  comparison.

## Cost & Rate Limits

Prices, Batch, tiers and the `oc-cost-ops` deltas: `10-cost-estimate.md`. Rate
limits: per-model RPS/TPM by spend tier (T0 `grok-4.7` 150 RPS / 50M TPM,
`grok-4.3` 37 RPS / 10M TPM); cached and reasoning tokens count toward TPM; 429 →
exponential backoff. `/oc-grok-api cost` reads `usage.input_tokens_details.cached_tokens`
for hit rate (target ≥ 60%, same bar as `/oc-claude-api cache-audit`) and
`usage.cost_in_usd_ticks` where present.

## Safety & Fallbacks

- **Retirements** (`/oc-grok-api migrate`, from the May-15-2026 guide): slugs keep
  resolving and redirect, billed at the target's rate:
  `grok-4-1-fast-reasoning`, `grok-4-fast-reasoning`, `grok-4-0709` → `grok-4.3 low`;
  `grok-4-1-fast-non-reasoning`, `grok-4-fast-non-reasoning`, `grok-3` → `grok-4.3 none`;
  `grok-code-fast-1` → `grok-build-0.1`; `grok-imagine-image-pro` →
  `grok-imagine-image-quality` → (2026-11-02) `grok-imagine-image-2.0`.
  The playbook pins the explicit id and effort rather than relying on the redirect.
- **400s to expect:** `reasoning.effort: none` off 4.3; altered reasoning
  ciphertext; rejected schema keywords; `previous_response_id` + `instructions`.
- **Beta model fallback:** every `grok-build-0.1` route carries `grok-4.7 medium`
  as the fallback the app switches to on a model-not-found or capability error.
- **Remote MCP without approval:** the template refuses to emit an `mcp` block
  without `allowed_tools`.

## C. The evaluator/reviewer lane

### C1 — `.grok/agents/opchain-evaluator.md` (also shipped as `plugins/opchain/agents/opchain-evaluator.md`)

```yaml
name: opchain-evaluator
description: Read-only opchain Phase 6 Evaluator. Grades a sprint against its contract with /oc-audit diff --read-only; never edits.
tools: read_file, grep, list_dir, run_terminal_command   # shell is needed for `git diff`; read-only comes from the invocation
permissionMode: plan
```

Body: the Phase 6 Evaluator spawn template from `oc-app-architect/SKILL.md`
(tool-named invocation first, `skill_invoked:` line, findings path, scores table,
verdict). **Read-only is enforced by the caller, not the file**: Grok has no
frontmatter for sandbox or capability mode and its `explore` agent runs shell
commands, so the contract is the headless flag set
`--permission-mode plan --sandbox read-only` (the same set xAI's own review
command uses). The agent file documents that; `scripts/grok-acceptance.mjs`
(AC-5.1) checks the tree is unchanged after a run. The plugin copy cannot set
`bypassPermissions`, `mcpServers` or hooks (plugin-agent rule), and does not.

**Artifact handoff under the sandbox.** `--sandbox read-only` allows writes only
under `~/.grok/`, `/tmp` and `/var/tmp`, while `/oc-audit diff --read-only` is
specified to write `audit/findings-<sha>.json` and a `handoffs.verification.verdict`
entry in oc-code-auditor's checkpoint, both inside the repository. A sandboxed
review therefore cannot complete the existing contract; the lane fixes this in two
places instead of weakening either rule:

1. **oc-code-auditor gains `--out <dir>`** (and honours `OPCHAIN_AUDIT_OUT`): with
   it, `/oc-audit diff --read-only <range>` writes `findings-<sha>.json` **and**
   `verdict-<sha>.json` (the exact `verification.verdict` handoff object, unbound)
   to `<dir>` instead of `audit/` and `.checkpoints/`, and prints both paths on
   its second report line. Without the flag, behaviour is unchanged.
2. **The caller persists.** The evaluator is invoked as
   `OPCHAIN_AUDIT_OUT=/tmp/opchain-eval/<sha> grok -p … --agent opchain-evaluator
   --permission-mode plan --sandbox read-only --output-format json`; afterwards the
   C3 mapper (`scripts/lib/grok-eval-map.mjs`, run outside the sandbox) copies
   `findings-<sha>.json` to `audit/findings-<sha>.json` (adding `reviewer: "grok"`
   and the `reviewers[]` entry), binds the verdict with
   `node scripts/checkpoint.mjs handoff oc-code-auditor --policy code-review-diff-v1
   --verdict <PASS|FAIL> --scope <range> --evidence audit/findings-<sha>.json`, and
   writes `sprints/sprint-N/eval-round-M.md`. The Phase 6 grader reads the
   persisted artifact and handoff exactly as it does for a Claude evaluator.

The agent's body names the `--out` location (`$OPCHAIN_AUDIT_OUT`) in its
invocation line, so a run without the variable fails loudly on the first write
attempt rather than reporting a findings path that does not exist. AC-5.1 checks
the sandboxed run's two files exist under `/tmp/opchain-eval/<sha>/`, AC-5.3
checks the mapper persists them, and the working tree is unchanged between the
two steps.

### C2 — `grok-build-plugin-cc` as a second reviewer

In Claude Code, `/grok-build:review --base main` (xAI's plugin, v0.2.0) runs
`grok -p <prompt> --agent explore --permission-mode plan --sandbox read-only
--output-format plain`. oc-code-auditor accepts its output as a reviewer:

- `audit/findings-<sha>.json` entries gain `reviewer: "grok"`; the artifact gains
  `reviewers[]` with `tool`, `model`, `effort` (`02-architecture.md` Data Model).
- `/oc-audit diff --reviewer grok <range>` is the verb that ingests a plain-text
  review into findings (parser: one finding per `- ` bullet with a `file:line`
  prefix; unparsed lines go to a `notes` field, never dropped silently).
- The Verifier treats `grok` findings like any other; the Phase 6 report shows a
  reviewer column. No finding is auto-accepted because two reviewers agree.

### C3 — headless result mapping

`grok -p` `json` result → `sprints/sprint-N/eval-round-M.md`:

| Grok field | Eval report field |
|---|---|
| `text` (or `structured_output` with `--json-schema`) | scores table + verdict (schema: the Phase 6 report, snake_case keys) |
| `stopReason` | `end_turn` → report complete; anything else → INCOMPLETE |
| `num_turns`, `usage`, `total_cost_usd` | "Evaluator cost" footer (feeds oc-cost-ops attribution) |
| `sessionId`, `requestId` | kept in the report header for replay |
| exit 1 / 130 / 143 | FAIL-TO-RUN, not a verdict |

Casing is mixed in Grok's result (`stopReason` camel, `num_turns` snake); the
mapper normalises and is unit-tested against a committed sample (AC-5.3).

## Which skills reference `oc-grok-api` after 2.2

| Skill | Change |
|---|---|
| **oc-app-architect** | Phase 2 AI-App Branch table gains the Grok signal row → `oc-grok-api`; `11-ai-architecture.md` source column reads "oc-claude-api or oc-grok-api" |
| **oc-cost-ops** | `model-tier-routing.md` provider column + Grok rows citing `oc-grok-api/references/pricing-reference.md`; the "Rules" gain the five Grok deltas |
| **oc-agent-forge** | `references/grok-runtimes.md`; description sentence "Model routing comes from oc-claude-api (Claude) or oc-grok-api (Grok)" |
| **oc-code-auditor** | `reviewer` field, `--reviewer grok` ingest |
| **orchestrator.md** | §3 handoff row "AI app on Grok surfaced in discovery → oc-grok-api"; §7 block (generated) |
| **oc-claude-api** | one sentence in "How This Skill Fits": "For xAI/Grok models the sibling hub is oc-grok-api." No other change |
| not changed | oc-rag-forge, oc-prompt-ops (scope §4), oc-integrations-engineer |

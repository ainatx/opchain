# opchain optimized for Grok — scope of the additional work

**Status:** discovery output (oc-app-architect Phase 1), 2026-11-30. Owner decisions recorded in §8 the same day. Spec merged in #701 (`spec/`, e7b0ffb3); sprint plan in `sprints/release-2.2/sprint-plan.md` (2026-12-02). Spec Q1 replaces the §8 A1 `failClosed` row: Grok has no such key, and the Git pre-commit verifier is the boundary.
**Question answered:** what additional work, code and components opchain needs to be
delivered "optimized for Grok".
**Sources:** the official Grok Build repository (`xai-org/grok-build`, Apache-2.0, user
guide under `crates/codegen/xai-grok-pager/docs/`), docs.grok.com (the docs.x.ai
redirect target), xAI's Grok Build launch and Cursor-merger announcements, and this
repository at `aabf0d30`. Third-party blog claims were discarded where the primary
source disagreed.

---

## 1. What "Grok" means here (three different targets)

"Optimized for Grok" resolves to three separable targets. They share almost no code.

| Target | What it is | Who it serves |
|---|---|---|
| **A. Grok Build as a runtime** | xAI's terminal coding agent (May 2026 beta, open-sourced July 2026; Cursor became the Grok Build desktop app on 2026-11-30). Reads AGENTS.md, CLAUDE.md, `.claude/skills/`, `.claude-plugin/` marketplaces, Claude-format hooks and `.mcp.json`. | Teams running opchain inside Grok Build instead of Claude Code |
| **B. Grok models via the xAI API** | `grok-4.7` (flagship, 500k ctx, $2/$0.50 cached/$6 per 1M), `grok-4.3` (1M ctx, $1.25/$0.20/$2.50), `grok-build-0.1` (code model, replaces the retired `grok-code-fast-1`). Responses API preferred; automatic prompt caching; server-side tools priced per 1k calls; remote MCP. | Apps that opchain's AI-native skills design and build on Grok instead of Claude |
| **C. Grok as a lane** | A second model in opchain's own Generator/Evaluator and audit loops, via Grok Build headless (`grok -p … --output-format json`) or xAI's own `grok-build-plugin-cc` bridge for Claude Code. | opchain users who want a non-Claude evaluator or reviewer |

Recommendation: **A is the product**. B is one new skill plus table rows. C is a
cheap option on top of A. The rest of this document is sized on that order.

---

## 2. Where opchain stands today on Grok Build (measured, not assumed)

Grok Build advertises zero-config Claude Code compatibility. For opchain that claim
is **true for the skills and the plugin packaging, and false for the enforcement**.

### 2.1 Works unchanged

- **Skills.** Grok scans `./.claude/skills/`, `.agents/skills/` and `~/.claude/skills/`
  by default (`GROK_CLAUDE_SKILLS_ENABLED`). Unknown frontmatter keys are ignored, so
  `displayName`, `phases`, `commands`, `triAgent`, `governance` pass through. Every
  skill becomes a slash command named after the skill (`/oc-git-ops`), and the plugin's
  `commands/*.md` become the sixteen `/oc-*` verbs. Body cap is 25,000 tokens; the
  largest oc- body (oc-app-architect) is ~11,700.
- **Plugin + marketplace.** Grok reads `.claude-plugin/marketplace.json` and
  `plugin.json` as-is, discovers `skills/`, `commands/`, `hooks/hooks.json`, and sets
  `CLAUDE_PLUGIN_ROOT`, `CLAUDE_PLUGIN_DATA` and `CLAUDE_PROJECT_DIR` aliases for
  hooks. Install should be `grok plugin marketplace add asfbay-bit/opchain-skills` then
  `grok plugin install opchain --trust`. Unverified: nobody has run `grok plugin
  validate plugins/opchain`.
- **Hook matchers.** `"matcher": "Bash"` fires on Grok's `run_terminal_command`.
- **Instruction files.** `CLAUDE.md`, `AGENTS.md`, `.claude/rules/*.md` all load. The
  updater's managed `AGENTS.md` section already addresses "Codex, Cursor, Copilot,
  Claude Code, and others".
- **Hosted MCP.** `https://opchain.dev/mcp` is Streamable HTTP and public, which is
  exactly what Grok Build's `[mcp_servers]` and the xAI API's `{"type":"mcp"}` tool
  require.

### 2.2 Silently broken (the part that matters)

| opchain hook | Claude Code behaviour | On Grok Build | Why |
|---|---|---|---|
| `pre-commit-gate.cjs` (the one enforcement mechanism) | Denies unverified `git commit` | **Fails open: every commit allowed** | Line 180 checks `input.tool_name !== "Bash"` → `allow()`. Grok's stdin carries `tool_name` as a snake alias but with the native value `run_terminal_command`. |
| `route-redirect.cjs` | Redirects a Bash call to the routed skill | Never fires | Same `tool_name` check. |
| `session-state.cjs` | Pipeline state injected at session start | **Lost** | Grok ignores `SessionStart` stdout entirely. No `additionalContext` channel on that event. |
| `route-prompt.cjs` (Jev router) | Injects `opchain route (p=…)` line | **Lost** | Grok discards an allowing `UserPromptSubmit` hook's stdout. Documented as a known gap. |
| `next-suggestion.cjs`, `task-end.cjs` | `systemMessage` shown in the UI | No-op | `systemMessage` is not a Grok Stop field. Harmless. The transcript scan for `"Skill"` lines also misses because Grok's transcript format differs. |

Net: on Grok Build today opchain is "skills + slash commands only", which is the state
the 2026-10-08 effectiveness audit measured as zero behavioural effect. The commit gate
is the piece that lifted that number, and it is the piece that does not fire.

### 2.3 Prose that names Claude Code tools

| Phrase | Files | Grok equivalent |
|---|---|---|
| "Invoke the Skill tool with skill …" / `Skill(skill=…)` | 103 / 93 | Grok's skill tool (`skill`, `invoke_skill` in the tracker; Claude's `Skill` name is in Grok's alias registry) |
| `AskUserQuestion` | 59 | `ask_user_question` (Claude name aliased in Grok's registry) |
| `SessionStart` / `PreToolUse` | 83 / 85 | Same event names |
| "Claude Code" | 123 | n/a — copy |

Grok maps the Claude names internally for matchers and permission rules. Whether the
*model* follows "Invoke the Skill tool" when its tool is called `skill` is untested;
this is the first eval to run, not something to assume either way.

---

## 3. Work breakdown — Target A: Grok Build as a first-class runtime

### A1. Hook envelope compatibility (code, small, highest value)

- Accept the Grok envelope in every hook: tool-name set `{Bash, run_terminal_command}`;
  read `toolInput`/`tool_input`, `sessionId`/`session_id`, `transcriptPath` (Grok sends
  it only sometimes; treat as optional). One shared `hooks/lib/envelope.cjs`.
- Keep deny semantics: Grok honours `hookSpecificOutput.permissionDecision: "deny"` and
  exit 2, both already used. Add `"failClosed": true` to the gate's hook entry so a
  crash is a deny on Grok too (Claude-format `"onFailure": "block"` is also accepted).
- Extend `test-gate.cjs` with a Grok-envelope fixture for every existing case
  (GATE-01…11 all re-run under the camelCase payload).
- Note Grok's `permission_mode` values (`default|auto|plan|bypassPermissions`); any
  check for `acceptEdits` never matches.
- Correction from the 2.1.2 build (2026-11-30): Grok's envelope is camelCase
  (`toolName`, `toolInput`, `sessionId`), not a snake_case alias, and `failClosed`
  is not a Grok hook field (every Grok hook failure is fail-open; only an explicit
  deny blocks). The patch reads both shapes and fails closed in the script;
  `hooks.json` is unchanged. `pre-commit-gate.cjs` has been unregistered since
  1.9.2; the live boundary is the Git pre-commit verifier, which Grok never bypassed.
  Shipped as v2.1.2 "Hooks that read Grok Build".

### A2. Replace the two lost injection channels (design decision, then code)

Session state and the router have no Grok channel at their current events. Options,
cheapest first:

1. **Grok-native skill triggering.** Add `when-to-use` frontmatter to every oc- skill,
   generated from `plugins/opchain/hooks/route-spec.json` intents, so Grok's own
   description matcher does what the Jev router does on Claude Code. Zero runtime
   code; one generator script; `gen-skills-catalog` must accept the key (it validates
   the oc- key set).
2. **First-tool `additionalContext`.** Carry the session-state block and the route line
   on the first `PreToolUse` of a turn (Grok delivers `additionalContext` with that
   call's result). Reaches the model one tool call late, but it reaches the model.
3. **Stop-hook continuation.** Grok's Stop `additionalContext` keeps the agent working
   for another round (max 8 per turn). Right channel for "next skill" if the owner
   wants it to act rather than display; wrong channel for a passive pointer.
4. **AGENTS.md.** Already carries "read `.checkpoints/` first". Strengthen with the
   `npm run checkpoint:status` command so the model can pull what Claude Code pushes.

Recommendation: 1 + 4 now, 2 behind a flag, 3 not at all.

### A3. Install, update, trust (code + copy)

- `oc-update`: recognise a Grok install. Grok reads `.claude/skills` and `.agents/skills`
  directly, so no new target directory is required; what is required is a
  `--target=grok` that writes the receipt, knows Grok has a plugin system
  (today `--with-plugins` refuses anything non-Claude as "Codex has no plugin system"),
  and runs `grok plugin update` when the `grok` CLI is on PATH (mirror of the existing
  `claude` CLI step). `doctor` should list `~/.grok/plugins/` as a surface.
- Trust is a Grok concept with no Claude Code analogue: project hooks, project skills
  and project MCP are skipped until `/hooks-trust` or `--trust`. `/oc-enroll` and the
  install page must say so, and `/oc-doctor`-style checks should read
  `grok inspect --json`.
- `/install`: a fifth flow behind a `site.feature.grok-install` flag, modelled on the
  Codex flow (`site.feature.codex-install`). Copy: plugin path (recommended), zip path,
  the trust step, and the honest line that `/oc-*` verbs are real slash commands on
  Grok (unlike Codex).
- READMEs (`skills/README.md`, `mirror/README.md`, root), `/compare` row, discovery
  tags in `src/lib/discovery.js` ("claude-code" → add "grok-build"), AGENTS.md template
  wording, glossary.

### A4. Skill prose for a second tool vocabulary (text, wide, mechanical)

- Decide one of: (a) keep Claude names and rely on Grok's alias registry, verified by
  eval; (b) dual-name on first mention ("the Skill tool, `skill` on Grok Build"); (c)
  a per-runtime glossary section in `orchestrator.md` §3 that every skill cites.
  (c) is one edit instead of 103, and `check-skill-contracts` can enforce the citation.
- `orchestrator.md` §3 "How to Invoke Another Skill" gains the Grok form; the Phase 6
  evaluator spawn template gains a `.grok/agents/` variant (Grok custom agents are
  `.md` files with `name`, `description`, `tools` frontmatter, like `.claude/agents/`).
- Grok's documented prompting preferences for its own model: name tools explicitly,
  concrete ordered steps, long detailed system prompts. opchain skills already do this.

### A5. Verification harness (the part that makes claims honest)

- Run `grok plugin validate plugins/opchain`, `grok inspect --json` in a consumer repo,
  and a headless gate test: `grok -p "commit this" --yolo --output-format json` must end
  with a denied commit, not a commit.
- An eval set in the existing `scripts/route-eval.mjs` style: does Grok invoke the
  right oc- skill from `description` + `when-to-use` on the Jev label set
  (`~/.claude/opchain-route/route-labels.jsonl`, 219 labels)? That number is the Grok
  analogue of the router's shadow score.
- CI cannot run Grok Build (SuperGrok login or `XAI_API_KEY`); this is a laptop
  acceptance script like the ow- acceptance runners, with golden outputs committed.

### A6. Things that are not needed

- No `.grok/skills/` or `.grok/plugins/` output. Grok reads the Claude locations.
- No separate marketplace. `.claude-plugin/marketplace.json` is accepted.
- No MCP work for Grok Build itself; `.mcp.json` and `[mcp_servers]` both reach
  `opchain.dev/mcp` already.

---

## 4. Work breakdown — Target B: Grok models in the AI-native skills

opchain's AI-native family is Claude-specific by name: `oc-claude-api` (hub),
`oc-agent-forge` (Claude Agent SDK), with `oc-rag-forge`, `oc-prompt-ops` and
`oc-cost-ops` pulling model facts from the hub. There is no OpenAI-compatible provider
coverage anywhere (0 mentions).

- **B1. `oc-grok-api` skill** (new, lockstep catalog). Mirrors `oc-claude-api`'s shape:
  model-routing tree (`grok-4.7` for spec/audit, `grok-4.3` for bulk at $1.25, Batch
  at 20% off), caching defaults (automatic, but set `prompt_cache_key` / `x-grok-conv-id`
  to raise hits), Responses API tool loop (`function_call_output` + `previous_response_id`,
  `tool_choice`, `parallel_tool_calls`), `reasoning.effort` matrix (`none` is a 400 on
  4.5+), structured outputs via `text.format`, server-side tools and their per-1k-call
  prices, remote MCP (`server_url`, `server_label`, `allowed_tools`; `require_approval`
  unsupported), the May-15-2026 retirement migration table. Needs its own
  `references/`, flag entries (`skills.registry.oc-grok-api.enabled`, command verbs),
  a `/skills/oc-grok-api` page, plugin/zip/MCP catalog regeneration, orchestrator §7
  entry and `check-skill-contracts` coverage. Cost is the same as any new oc- skill.
- **B2. Hub refactor** (optional, larger). Make `oc-claude-api` the Claude provider under
  a provider-neutral `oc-llm-api` hub that `oc-agent-forge`, `oc-rag-forge`,
  `oc-prompt-ops` and `oc-cost-ops` route through. Right long-term; not required for
  "optimized for Grok". Recommend deferring.
- **B3. `oc-cost-ops` tier table.** Add Grok rows to
  `references/model-tier-routing.md` (`grok-4.3` for routing/classification/bulk,
  `grok-4.7` for spec/audit, Batch for overnight). Small.
- **B4. `oc-agent-forge`.** Grok has no Agent SDK; the equivalents are the Responses API
  agent loop, Grok Build headless/ACP (`grok agent stdio`), and remote MCP. One
  reference doc, not a new skill.
- **B5. opchain's own hosted MCP as a Grok API tool.** Already works on paper:
  `{"type":"mcp","server_url":"https://opchain.dev/mcp","server_label":"opchain"}`.
  Risk: Free-plan Bot Fight Mode may challenge xAI's servers the way it challenges
  GitHub's probes (see `docs/runbooks/cloudflare-challenge.md`). One curl-free test
  through the xAI API settles it. Document the recipe on `/install` and in `server.json`
  descriptions if it passes.

---

## 5. Work breakdown — Target C: Grok as an evaluator/reviewer lane

- **C1.** A `.grok/agents/opchain-evaluator.md` (or a plugin `agents/` entry) carrying
  the Phase 6 Evaluator prompt and `/oc-audit diff --read-only`. Grok's built-in
  `explore` agent is read-only, which matches the read-only reviewer contract.
- **C2.** In Claude Code, xAI's `grok-build-plugin-cc` already provides
  `/grok-build:review --base main` (runs `grok -p … --agent explore --permission-mode
  plan --sandbox read-only`). oc-code-auditor could accept it as a second reviewer with
  a `reviewer: grok` field in the findings artifact. Integration, not invention.
- **C3.** Headless harness: `grok -p` has `--json-schema` for structured output (snake
  case result), `--max-turns`, `--yolo`, exit 1/130/143. The evaluator report schema in
  `sprints/sprint-N/eval-round-M.md` maps onto it directly.

---

## 6. Sizing (CLAUDE hours, USER hours)

| Item | Claude | User | Notes |
|---|---|---|---|
| A1 envelope lib + gate fixtures | 4 | 0.5 | Hook unit tests run with plain node |
| A2 `when-to-use` generator + AGENTS.md line | 3 | 0.5 | Needs catalog validator change |
| A2 first-tool additionalContext (flagged) | 3 | 0 | Optional |
| A3 oc-update `--target=grok` + doctor | 5 | 0.5 | Tests in `tests/update-opchain.test.js` |
| A3 `/install` flow + flag + READMEs + compare + discovery tags | 4 | 1 | Lighthouse budgets apply |
| A4 orchestrator §3 runtime glossary + contract check | 3 | 0.5 | One edit, enforced |
| A5 acceptance script + route eval on Grok | 4 | 2 | User runs it: Grok login is theirs |
| B1 `oc-grok-api` skill + surfaces | 8 | 1 | Standard new-skill cost |
| B3 cost-tier rows | 1 | 0 | |
| B4 agent-forge reference | 2 | 0 | |
| B5 hosted MCP via xAI API test + docs | 1 | 0.5 | Paid API call; one |
| C1 + C3 evaluator agent + headless mapping | 3 | 0.5 | |
| C2 plugin-cc reviewer field | 2 | 0 | |
| **Total A** | **26** | **5** | |
| **Total B** | **12** | **1.5** | |
| **Total C** | **5** | **0.5** | |

Release shape (owner decision, 2026-11-30): **this work is the 2.2 release.** The
ow- family release that 2.2 was reserved for is postponed indefinitely; `OPCHAIN_SHIP_WORK`
stays unset and no ow- output ships. All three targets (A, B, C) are in scope. The
commit-gate envelope fix (A1) does not wait for that cut: it ships first, on its own, as a
**2.1.2 patch** (owner decision, 2026-11-30, second round), because the current state is a
silent fail-open on a runtime that reads our plugin by default.

---

## 7. Risks and unknowns

- **Trust gate.** Grok skips project hooks/skills until the folder is trusted. A user
  who installs the plugin but never trusts the repo gets no gate and no error.
- **Model obedience to Claude tool names.** Untested. A5 measures it before A4 commits
  to a rewrite.
- **Grok Build is moving.** Cursor merged in today (2026-11-30); `@Build` replaces
  `@Cursor` on 2026-12-07; the TUI gains Cursor's harness and third-party models.
  Hook and skill surfaces are documented in the open-source repo (last push
  2026-09-29) but the merged product may shift them. Pin facts to a `SOURCE_REV`.
- **Third-party models inside Grok Build.** "Runs on Grok Build" and "runs on the
  grok-build model" are different claims. The install copy must say which.
- **Bot Fight Mode vs xAI's MCP fetcher** (B5).
- **Jev telemetry.** Route labels and shadow scoring assume Claude Code's
  `transcript_path`; Grok's optional `transcriptPath` and different JSONL shape mean
  the router's measurement loop does not transfer without work.

---

## 8. Owner decisions (2026-11-30)

| Fork | Decision | Note |
|---|---|---|
| Scope | **A + B + C** | Runtime parity, `oc-grok-api` + cost tiers + agent-forge reference + hosted-MCP-via-xAI test, and the evaluator/reviewer lane including the `grok-build-plugin-cc` reviewer field. |
| Ship vehicle | **Replaces 2.2; the ow- release is postponed indefinitely** | 2.2 = "Grok" instead of the ow- family. RELEASING §2a's ow- gating stays as is (nothing ships). The 2.2 site/changelog surfaces prepared for ow- need re-pointing (see `docs/plans/2026-10-09-v2.1-site-update.md` and the ow- sprint plan for what was staged). |
| A2 channel | **Stop-hook continuation + `when-to-use` frontmatter** | Session state and the next-skill pointer travel on Grok's `Stop` `additionalContext`, which keeps the agent working another round (8 per turn max; filter `reason == "end_turn"`; check `stopHookActive`). This makes next-skill *act* rather than display. Because Stop fires after the turn, the first prompt of a session gets no route line from it; the generated `when-to-use` frontmatter on every skill (read by Grok at load) covers that first turn. No `AGENTS.md` change (second-round decision, same day). |
| A1 timing | **2.1.2 patch first** | The envelope lib, `failClosed` on the gate and the Grok-envelope fixtures in `test-gate.cjs` ship as a patch release ahead of the 2.2 spec work. The gate is the one enforcement mechanism and it is fail-open on Grok Build today (second-round decision). |
| A4 wording | not decided | Default to the runtime glossary in orchestrator §3 unless the A5 eval shows Grok ignores the Claude tool names. |
| Scope PR | ainatx/opchain#700 | Squash auto-merge once CI is green. The 2.2 `/oc-spec` runs in a fresh session after it merges. |

Next: A1 as the 2.1.2 patch (`/oc-spec` scoped to the hook envelope, then the usual patch
cut), then `/oc-spec` for 2.2 "Grok" (the rest of A, then B, then C) in a new session once
#700 has merged.

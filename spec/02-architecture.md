# Architecture Design — v2.2 "opchain optimized for Grok"

**Status:** spec draft (oc-app-architect Phase 2), 2026-11-30. Binding inputs:
`docs/plans/2026-11-30-grok-optimization-scope.md` §8 (decisions), the 2.1.2 patch
(A1, the hook envelope lib), and the Grok Build user guide at
`SOURCE_REV = xai-org/grok-build@main, crates/codegen/xai-grok-pager/docs/user-guide/`
read 2026-11-30 (files `08-skills`, `09-plugins`, `10-hooks`, `14-headless-mode`,
`16-subagents`, `18-sandbox`, `26-config-reference`). Facts below that the guide
does not state are marked **unverified**.

## Pattern

**One plugin, two runtimes, a runtime adapter at the hook boundary.** opchain keeps
a single `plugins/opchain/` tree that Claude Code and Grok Build both load as-is.
The only runtime-specific code is at the hook stdin/stdout boundary: a shared
envelope reader normalises the two payload shapes, and each injection channel is
chosen per runtime because the two agents deliver hook output to the model on
different events. Skills, commands, marketplace and MCP are unchanged in shape;
they gain data (`when-to-use` frontmatter, Grok rows, one new skill).

Why not a `.grok/` output tree: Grok reads `.claude/skills`, `.claude-plugin/`,
`.mcp.json` and Claude-format `hooks.json` natively (`[compat.claude]`, all on by
default). A second tree would be a second thing to drift.

## Glossary — the Grok runtime

| Term | Meaning here | Source |
|---|---|---|
| **Grok Build** | xAI's terminal coding agent (`grok` CLI) and, since 2026-11-30, the Cursor-derived desktop app. "Runs on Grok Build" ≠ "runs on the grok-build model": the TUI can run third-party models. | scope §1, §7 |
| **grok-build-0.1** | xAI's code model, default model inside Grok Build; `grok-code-fast-1` routes to it since 2026-05-15. | docs.grok.com migration guide |
| **Trust** | A per-folder gate with no Claude Code analogue. Until the folder is trusted (`grok --trust`, `/hooks-trust`) project hooks are silently skipped and project skills/commands are not discovered. `grok plugin install <src> --trust` trusts the *plugin*; `~/.grok/plugins/` is trusted automatically, `.grok/plugins/` is not. `[folder_trust] enabled=false` / `GROK_FOLDER_TRUST=0` turns the gate off. | 09-plugins, 10-hooks |
| **Hook envelope** | Grok's stdin JSON is camelCase: `hookEventName` (snake value), `hook_event_name` (Claude PascalCase value), `sessionId`, `cwd`, `workspaceRoot`, `timestamp`, `permissionMode`, `promptId`, `toolName`, `toolInput`, `toolUseId`, `toolInputTruncated`. No `tool_name`/`tool_input`; `transcriptPath` **unverified** (treat as optional). | 10-hooks |
| **`run_terminal_command`** | Grok's shell tool. A `"matcher": "Bash"` entry fires on it (alias table), but `toolName` carries the native value. `custom-hooks.md` spells the alias `run_terminal_cmd`; the envelope lib accepts both. | 10-hooks, custom-hooks |
| **Permission modes** | `default` \| `auto` \| `plan` \| `bypassPermissions`. `acceptEdits` never matches. | 10-hooks |
| **Stop continuation** | On `Stop`, `hookSpecificOutput.additionalContext` (or `decision: "block"` + `reason`) keeps the agent working another round; **8 continuations per turn**, counter resets on the next user prompt. Input carries `reason` (`end_turn`, or `channel_closed`/`shutdown` at session end), `stopHookActive` (true while a prior stop-hook continuation is running) and `lastAssistantMessage` (≤ 32,768 chars). | 10-hooks |
| **Lost channels** | `SessionStart` stdout ignored; an allowing `UserPromptSubmit` hook's stdout discarded; `PreToolUse` `additionalContext` delivered only for settings-file hooks (not plugin `hooks.json`) and after the call runs. `systemMessage` **not stated** anywhere. | 10-hooks, custom-hooks |
| **Fail-open** | Every hook failure (timeout, crash, malformed output, non-zero exit other than 2) is fail-open; only an explicit `deny`/exit 2 blocks. **No `failClosed` or `onFailure` key is documented.** | 10-hooks |
| **`when-to-use`** | Kebab-case skill frontmatter key Grok matches against the prompt, alongside `description`, to invoke a skill. Other read keys: `name`, `description`, `allowed-tools`, `argument-hint`, `user-invocable`, `disable-model-invocation`, `model`, `effort`, `license`, `compatibility`, `metadata`. Unknown keys are ignored. Body cap 25,000 tokens. | 08-skills |
| **Skill directories** | `./.grok/skills`, `./.grok/commands`, `~/.grok/skills`, `~/.claude/skills`, `./.claude/skills`, `.agents/skills` at each tier, every dir between cwd and repo root; `GROK_CLAUDE_SKILLS_ENABLED=false` turns the Claude scan off. | 08-skills |
| **Plugin env** | `GROK_PLUGIN_ROOT`, `GROK_PLUGIN_DATA`, with `CLAUDE_PLUGIN_ROOT` / `CLAUDE_PLUGIN_DATA` set as aliases; `${VAR}` in a hook `command` is expanded once by the runner. `CLAUDE_PROJECT_DIR` appears in the guide but its alias definition is **unverified**. | 09-plugins, 10-hooks |
| **Headless** | `grok -p "<prompt>" --output-format plain\|json\|streaming-json\|streaming-messages-json`, `--max-turns N`, `--yolo` (alias `--always-approve`), `--permission-mode <mode>`, `--sandbox <profile>`, `--agent <name>`, `--json-schema` (structured output in the result stream). Exit 0/1/130/143. The `json` result mixes casing: `text`, `stopReason`, `sessionId`, `requestId`, `num_turns`, `usage`, `total_cost_usd`. | 14-headless-mode |
| **Sandbox profiles** | `off` (default), `workspace`, `devbox`, `read-only`, `strict`. `read-only` allows all reads, writes only under `~/.grok`, `/tmp`, `/var/tmp`; child network blocked on Linux only. Process-wide, set at startup. No frontmatter key. | 18-sandbox |
| **Custom agents** | `.grok/agents/<name>.md` or `~/.grok/agents/`, frontmatter `name`, `description`, `tools` (comma list), `permissionMode`, `mcpInheritance`, `mcpServers`, `hooks`; plugin agents may not set `bypassPermissions`, `mcpServers` or hooks. Built-in `explore` **runs shell commands** (reads, greps, no edits). Read-only is a *capability mode* set by role default, not frontmatter. | 16-subagents |
| **`grok-build-plugin-cc`** | xAI's Claude Code plugin (v0.2.0, Apache-2.0): `/plugin marketplace add xai-org/grok-build-plugin-cc`, `/plugin install grok-build@xai-grok-build`. `/grok-build:review --base main` runs `grok -p <prompt> --agent explore --permission-mode plan --sandbox read-only --cwd <ws> --output-format plain`, optional `--model`, `--effort low\|medium\|high`. Other commands: `check`, `critique`, `delegate`, `import`, `runs`, `show`, `stop`. | repo README |
| **`grok inspect --json`** | Dumps what Grok loaded in this folder: plugins, skills, hooks, trust state. Output schema **unverified** (A5 pins it). | 08-skills, 09-plugins |
| **MCP config** | `[mcp_servers.<name>]` with `url = "…"` (remote) or `command` (stdio), optional `headers`, `bearer_token_file`; `.mcp.json` (Claude format) is read from the project root unless dismissed. | 07-mcp-servers |

## System Diagram

```
                     Claude Code                         Grok Build
                     ───────────                         ──────────
 SessionStart ──► session-state.cjs ── additionalContext ──► model
                                                          ✗ stdout ignored
 UserPromptSubmit ► route-prompt.cjs ── additionalContext ──► model
                                                          ✗ stdout discarded
                                                          ✓ when-to-use frontmatter
                                                            (read at load; covers the
                                                             first prompt of a session)
 PreToolUse(Bash) ► route-redirect.cjs (the only registered PreToolUse hook)
                    │ tool_name "Bash"                     toolName "run_terminal_command"
                    └── hooks/lib/envelope.cjs (2.1.2) reads both ──► redirect / allow
 git commit ──────► .git/hooks/pre-commit verifier (/oc-enroll) — runtime-agnostic:
                    the commit boundary on both agents; pre-commit-gate.cjs is an
                    unregistered legacy hook (since 1.9.2), fail-closed since 2.1.2
 Stop ───────────► task-end.cjs, next-suggestion.cjs      grok-stop.cjs (NEW)
                    systemMessage (UI only)               additionalContext ──► agent
                                                            runs one more round
                                                            (≤ 1 opchain-initiated per turn)
```

## Component Breakdown

### `plugins/opchain/hooks/lib/envelope.cjs` — shared dependency, ships in 2.1.2

Owned by the A1 patch "Hooks that read Grok Build" (sibling session,
`claude/jovial-bose-f4fc43`). As shipped there: `parseEnvelope` / `readEnvelope`
never throw and return `runtime` (`claude` | `grok` | `unknown`), `isShell`,
`toolKnown`, `command`, `sessionId`, `transcriptPath`, `cwd`, `stopHookActive`
and `raw`, with the full Claude→Grok alias table (`CLAUDE_TO_GROK`). Every hook
(`route-redirect`, `session-state`, `next-suggestion`, `route-prompt`,
`pre-commit-gate`) reads its fields through it; `test-gate.cjs` runs every case
under both shapes (386 cases) and `tests/hook-envelope.test.js` covers the lib.

What 2.2 **adds** to the lib, additively, for the Stop hook: accessors for
`reason`, `lastAssistantMessage`, `permissionMode` and `promptId` (all present
only on Grok; `null` elsewhere). Nothing existing changes.

`pre-commit-gate.cjs` is **not** the commit boundary: it has been unregistered
from `hooks.json` since 1.9.2 (an "unregistered legacy compatibility artifact"),
and 2.1.2 made it fail closed on an unreadable envelope (GATE-13) without
re-registering it (owner decision, 2026-11-30). The boundary is the Git
`pre-commit` verifier under `.git/opchain/commit-gate/v1`, installed by
`/oc-enroll`, which Git runs whatever agent issued the commit. On Grok Build the
gate therefore holds today in any enrolled repository; what A2 restores is the
*visibility* layer (state and pointer), not enforcement.

### `plugins/opchain/hooks/grok-stop.cjs` — the Grok injection channel (A2)

A new `Stop` entry in `hooks.json`, after `task-end.cjs` and
`next-suggestion.cjs`. Behaviour:

1. `readEnvelope`; if `runtime !== "grok"` exit 0 with no output (Claude Code
   keeps `next-suggestion.cjs`'s `systemMessage`; nothing is emitted twice).
2. Exit silently when `reason !== "end_turn"`, when `stopHookActive === true`,
   or when the per-session state file says this turn already got an opchain
   continuation (**budget: 1 per turn**, well under Grok's cap of 8; the limit is a
   constant, not a flag).
3. Compose `additionalContext` from two sources, both existing logic lifted into
   `hooks/lib/next-skill.cjs` (shared with `next-suggestion.cjs`):
   - **Session-state block**, once per session: the first `Stop` of a `sessionId`
     carries what `session-state.cjs` prints on Claude Code (pipeline state,
     release-resume line, `npm run checkpoint:status` pointer). Later Stops omit it.
   - **Next-skill pointer**, phrased as an instruction to act, not display:
     "Invoke the Skill tool with skill "<id>" and args "<verb …>" — <reason from the
     checkpoint>." (the tool-named form orchestrator.md §3 measures at 72/72).
     Skill-invocation detection uses `lastAssistantMessage` and the state file, not
     the transcript: `transcriptPath` is optional on Grok and the JSONL shape differs.
4. Emit `{"hookSpecificOutput":{"hookEventName":"Stop","additionalContext":"…"}}`
   and record the turn in the state file. Nothing to say → no stdout → agent stops.

**Channel risk and fallback.** The guide restricts `additionalContext` to "hooks
configured in a settings file"; whether a plugin `hooks.json` entry qualifies is
unstated. AC-1.1 probes it on a real install. If the context is dropped, the
fallback (behind `OPCHAIN_GROK_STOP_MODE=block`, flipped by the acceptance script's
finding) emits `{"decision":"block","reason":"<same text>"}`, which the guide
documents as feeding `reason` back as a user message and running another round.
Same budget, same filters.

**State file.** `${CLAUDE_PLUGIN_DATA}/grok-sessions/<sessionId>.json` (falls back
to `.git/opchain/grok-sessions/` when the var is unset): see Data Model. Entries
older than 7 days are pruned on write.

### `scripts/gen-when-to-use.mjs` — first-turn cover (A2)

Generates a `when-to-use:` frontmatter value for every `skills/oc-*/SKILL.md`
from `plugins/opchain/hooks/route-spec.json` (`index`, `notFor`, verbs), the same
source the Jev router scores against, so a Grok match and a Claude route agree by
construction. Checked in (the plugin and zip ship SKILL.md files), drift-gated by
`--check` in `pretest`/`prebuild` like `gen-route-spec` and `§7 --write`.
Template, ≤ 600 chars, one paragraph:

> `<index>` Use when the request asks for `<top 3 verbs, as phrases>`. `<notFor>`

Validator changes: `gen-skills-catalog.mjs` admits `when-to-use` for the oc-
catalog (`validateOcSkill`); `check-skill-contracts` scans it for undeclared verbs
like any other prose; `sync-bundles` / `sync-plugin-skills` carry it through.
Claude Code ignores the key. The ow- catalog is untouched (`AGENT_SKILLS_KEYS`
unchanged; it does not ship).

### `plugins/opchain/skills/oc-update/scripts/update.mjs` — `--target=grok` (A3)

- `targetsFor`: `grok` → `['.claude/skills']` (Grok reads it; no new directory),
  `both` unchanged, new `all` = claude + codex (grok is covered by claude's dir).
- Receipt (`.opchain-install.json`, schema 1): new optional `runtimes: ["claude","grok",…]`
  recording which runtimes the install was declared for; absent = `["claude"]`.
- `--with-plugins` with a grok runtime: allowed; the "Codex has no plugin system"
  refusal keys on the *codex-only* install, as today.
- Post-skill step: when `grok` is on PATH and the receipt lists `grok`, run
  `grok plugin update opchain` (mirror of the `claude` CLI step; exit 4 semantics
  reused). Failure never touches skills.
- `doctor`: two new surfaces, `~/.grok/plugins/` (trusted) and `./.grok/plugins/`
  (needs trust); when `grok` is on PATH, read `grok inspect --json` and report the
  trust state and whether the opchain hooks are listed. New findings:
  `grok-folder-untrusted`, `grok-plugin-not-loaded`.

### `/install` flow 5 + flag (A3)

`site.feature.grok-install` in `src/lib/flags/registry.js` (boolean, category
`release`, owner `site`), **default false until AC-3.x pass**, flipped in the
release cut like `codex-install` ("On as of v1.4.3"). `install.astro` gains a
Grok Build section modelled on the Codex one: plugin path (recommended), zip
path, the trust step, `/oc-enroll`, verify with `grok inspect --json`, and the
honest line that `/oc-*` verbs are real slash commands on Grok. Copy says which
model claim it makes. Also: READMEs, `/compare` row, `discovery.js` tags gain
`"grok-build"`, glossary entries.

### `skills/oc-grok-api/` (B1), tier rows (B3), agent-forge reference (B4)

Specified in `11-ai-architecture.md`. Catalog consequences: 37 skills, one more
`skills.registry.*` and `skills.command.*` flag set (generated), one §7 block, one
README row in three READMEs, plugin/zip/MCP catalog regeneration, route-spec
entry (and therefore a `when-to-use`).

### `.grok/agents/opchain-evaluator.md` + `reviewer` field (C1–C3)

Specified in `11-ai-architecture.md` §C. Architecture note: read-only comes from
the *invocation* (`--permission-mode plan --sandbox read-only`), never from the
agent file, because Grok has no frontmatter for sandbox or capability mode.

## Data Model

No database. Four file schemas change or appear.

### `.opchain-install.json` (receipt) — additive

```json
{ "schema": 1, "version": "2.2.0", "files": { "<path>": "<sha256>" },
  "runtimes": ["claude", "grok"] }
```

`runtimes` optional; unknown to 2.1.x readers, which validate only `files` and
`version`.

### `grok-sessions/<sessionId>.json` — new, plugin-private

```json
{ "sessionId": "…", "firstStopAt": "2026-12-01T00:00:00Z",
  "stateBlockSent": true,
  "turns": { "<promptId|turnKey>": { "continuations": 1, "pointer": "oc-git-ops /oc-commit" } },
  "updatedAt": "…" }
```

`turnKey` is `promptId` when present, else a hash of `lastAssistantMessage`.

### `audit/findings-<sha>.json` — additive

Each finding gains `"reviewer": "claude" | "grok"` (absent = `claude`) and the
artifact gains top-level `"reviewers": [{ "id": "grok", "tool": "grok-build-plugin-cc /grok-build:review", "model": "grok-4.7", "effort": "high" }]`.
oc-code-auditor's Verifier treats a `grok` finding like any other; the Phase 6
report lists reviewer per finding. A sandboxed Grok evaluator cannot write this
file itself (`--sandbox read-only`): `/oc-audit diff --read-only` gains
`--out <dir>` / `OPCHAIN_AUDIT_OUT` and writes `findings-<sha>.json` plus an
unbound `verdict-<sha>.json` there; the C3 mapper persists them into `audit/` and
binds the handoff from outside the sandbox (`11-ai-architecture.md` §C1).

### `skills/<id>/SKILL.md` frontmatter — additive

`when-to-use: >` (generated, string). Validator admits it for oc-.

### Flag registry — additive

| Flag | Type / default | Owner |
|---|---|---|
| `site.feature.grok-install` | boolean / **false** (flipped at release) | site |
| `skills.registry.oc-grok-api.enabled` | generated / true | skills |
| `skills.command.oc-grok-api*.enabled` | generated / true | skills |

No runtime flag gates the Stop channel: it is hook code in the plugin, not a
site feature, and PostHog is not reachable from a hook. The env override
`OPCHAIN_GROK_STOP_MODE=context|block|off` is the kill switch (decision Q4).

## API Design

No HTTP API changes. The contracts are process boundaries:

| Boundary | Input | Output | Owner |
|---|---|---|---|
| Hook stdin/stdout, both runtimes | Claude or Grok envelope | `hookSpecificOutput` / `decision` JSON, exit 0 or 2 | `envelope.cjs` (2.1.2) + hooks |
| `opchain update --target=grok` | CLI flags, receipt | receipt, AGENTS.md section (unchanged text), exit codes 0/4 | oc-update |
| `gen-when-to-use [--check]` | route-spec.json, SKILL.md | SKILL.md frontmatter, exit 1 on drift | scripts |
| `scripts/grok-acceptance.mjs` | a Grok Build install on the laptop | JSON report + goldens under `tests/fixtures/grok-acceptance/` | A5 |
| `route-eval grok` | labels JSONL, `grok -p` | report (recall / false-suggestion) | A5 |
| xAI Responses API | see `04-integrations.md` | | oc-grok-api |

## State Management

Per-session state lives in the plugin data dir keyed by `sessionId`; the
checkpoint files stay the cross-session store. Nothing new is written to
`.checkpoints/`. The Stop hook never writes to the repository.

## Caching Strategy

Not applicable to the runtime work. Prompt-caching guidance for Grok-backed
apps is in `11-ai-architecture.md`.

## Error Handling & Recovery

- **Fail-open is the runtime's rule for plugin hooks; enforcement does not live
  in a plugin hook.** Grok documents no `failClosed` key (an unknown key such as
  Claude's `onFailure: "block"` is tolerated but ignored), so no hook in
  `hooks.json` is relied on to block anything. The commit boundary is the Git
  `pre-commit` verifier, which Grok's hook policy never touches. The legacy
  `pre-commit-gate.cjs` stays unregistered and keeps its 2.1.2 fail-closed
  behaviour (GATE-13) for anyone who wires it by hand. Advisory hooks keep their
  work under Grok's 5 s default timeout. This supersedes the scope's "add
  `failClosed: true`" (decision Q1, 2026-11-30; the A1 session reached the same
  conclusion independently, see the shared notes folder).
- **Stop hook errors never continue the agent.** Any exception → no stdout → the
  agent stops normally (Grok's documented behaviour for a failed Stop hook).
- **Updater:** `grok plugin update` failure is exit 4, skills unaffected (same
  contract as the `claude` CLI step).
- **Untrusted folder:** no hook runs and no error is shown. `doctor` and the
  `/install` copy are the only places this is visible; AC-2.3 checks the doctor
  finding.

## Background Jobs (if applicable)

None. The route eval and acceptance script are owner-run, on demand.

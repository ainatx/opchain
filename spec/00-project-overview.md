# v2.2 "opchain optimized for Grok" — Project Overview

**Status:** spec (oc-app-architect Phase 2), 2026-11-30. The discovery interview for
this release is the scope document
`docs/plans/2026-11-30-grok-optimization-scope.md` (merged in ainatx/opchain#700);
its §8 decisions are binding on every file in this `spec/` set. This file only
orients a reader; it does not restate the scope.

## Problem Statement

Grok Build (xAI's terminal coding agent, now also the Cursor desktop app) reads
opchain's skills, plugin and marketplace as-is, but the plugin's behavioural
mechanisms are lost there: before 2.1.2 every plugin hook read Claude's snake_case
envelope, so the registered `PreToolUse` hook never fired on Grok's
`run_terminal_command`, and the two injection channels (session state at
`SessionStart`, the route line at `UserPromptSubmit`) are discarded by the
runtime. The commit boundary itself was never open: it is the Git `pre-commit`
verifier installed by `/oc-enroll`, which runs under any agent. On Grok Build
today opchain is "skills + slash commands + the Git gate", with no pipeline state
and no next-skill pointer reaching the model. Separately, opchain's AI-native skills
know only Claude models, and its evaluator loops have no non-Claude lane.

## Solution Summary

Three targets, one release (v2.2 replaces the postponed ow- release):

- **A. Runtime parity on Grok Build.** Shared hook envelope (2.1.2 patch, already
  separate), Stop-hook continuation as the Grok injection channel, generated
  `when-to-use` frontmatter for first-turn coverage, `oc-update --target=grok`,
  a fifth `/install` flow behind a flag, a laptop acceptance harness.
- **B. Grok models in the AI-native skills.** New `oc-grok-api` sibling of
  `oc-claude-api`, Grok rows in the cost-tier table, an agent-forge reference,
  and one paid test of the hosted MCP server through the xAI API.
- **C. Grok as an evaluator/reviewer lane.** A `.grok/agents/opchain-evaluator.md`
  agent, a `reviewer` field on the findings artifact for xAI's
  `grok-build-plugin-cc` review command, and the headless result mapping.

## Target Users

- **Teams running opchain inside Grok Build** (A): they install the plugin the
  Claude way and expect the gate, the pointer and the pipeline state to work.
- **Builders of Grok-backed apps** using opchain's AI-native skills (B).
- **opchain users who want a second-opinion reviewer** that is not Claude (C).

## Success Metrics

| Metric | Target | Where measured |
|---|---|---|
| Commit gate denies an unverified commit on Grok Build | 100% of acceptance runs (AC-3.2) | `scripts/grok-acceptance.mjs` |
| Next-skill pointer acts on Grok (Stop continuation) | ≥ 1 continuation observed per acceptance run (AC-1.1) | same |
| Grok picks the right oc- skill from `description` + `when-to-use` | recall on `implied` labels ≥ the Claude router's shadow score at an equal-or-lower false-suggestion rate on `none` labels (AC-3.3) | `route-eval grok` report |
| `grok plugin validate plugins/opchain` | clean | acceptance script |
| Hosted MCP reachable from the xAI API | one successful `list_skills` call (AC-4.4) | B5 test transcript |

## Assumptions & Constraints

- Grok Build facts are pinned to the open-source repo `xai-org/grok-build` user
  guide read 2026-11-30 (`SOURCE_REV` recorded in `02-architecture.md`); the
  merged Cursor product may move them.
- CI cannot run Grok Build (login or `XAI_API_KEY`); every Grok-side check is a
  laptop acceptance script with committed golden outputs.
- `OPCHAIN_SHIP_WORK` stays unset; nothing ow- ships.
- A1 (hook envelope, `failClosed`, gate fixtures) is the 2.1.2 patch and is a
  dependency of this release, not part of it.
- A4 (skill prose for Grok tool names) is decided after the A5 eval; this spec
  does not decide it.

## Risk Register

See scope doc §7, plus three found while writing this spec: Grok documents hook
failures as fail-open with no `failClosed` key (02 §Error Handling); the scope's
"gate fails open" finding described `pre-commit-gate.cjs`, an unregistered legacy
hook, while the live Git verifier is runtime-agnostic (02 §Component Breakdown);
and Grok's `explore` agent runs shell commands, so "read-only reviewer" must come
from the headless flags, not the agent (11 §C).

## Decisions taken in the spec round (owner, 2026-11-30)

| # | Fork | Decision |
|---|---|---|
| Q1 | Fail-closed on Grok (no `failClosed` key documented) | No `failClosed` key is added. Commit enforcement stays where it is, the runtime-agnostic Git `pre-commit` verifier; the unregistered legacy `pre-commit-gate.cjs` already denies on an unreadable envelope since 2.1.2 (GATE-13) and stays unregistered. Advisory plugin hooks (`route-redirect`, `grok-stop`) accept Grok's fail-open rule and keep their work under the 5 s default timeout. `02-architecture.md` §Error Handling |
| Q2 | Read-only reviewer (Grok's `explore` runs shell) | Read-only comes from the invocation: `--permission-mode plan --sandbox read-only`; the agent file sets `permissionMode: plan`; AC-5.1 checks the tree is unchanged. `11-ai-architecture.md` §C1 |
| Q3 | `grok-build-0.1` (beta, only the news post prices it) | Ship the row tagged `beta` with the two verified prices ($1 / $2), the rest marked unverified, `grok-4.7 medium` as the fallback every route carries. `11-ai-architecture.md`, `10-cost-estimate.md` |
| Q4 | Stop continuation budget | One opchain-initiated continuation per turn (state block + pointer in one message), never when `stopHookActive` or `reason != end_turn`; `OPCHAIN_GROK_STOP_MODE=context\|block\|off` is the only switch; no registry flag. `02-architecture.md` §grok-stop.cjs |
| Q5 | `when-to-use` placement | Generated into each `skills/oc-*/SKILL.md` by `scripts/gen-when-to-use.mjs`, drift-gated by `--check` in pretest. `02-architecture.md` |
| Q6 | `site.feature.grok-install` default | False at merge; flipped to true in the release-cut PR that records the AC-3 evidence. `07-devops.md` |

## Scope Boundaries

In: everything in scope doc §3–§5 except A1 and A4. Out: the `oc-llm-api` hub
refactor (B2), any `.grok/skills` or `.grok/plugins` output, a separate
marketplace, MCP work for Grok Build itself, AGENTS.md changes, the ow- release.

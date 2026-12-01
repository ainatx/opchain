# DevOps & Deployment — v2.2 "opchain optimized for Grok"

**Status:** spec draft (oc-app-architect Phase 2), 2026-11-30. oc-stack-forge was
not re-run: the stack is the existing one (Node 22 CommonJS hooks, Astro 5 site on
the `opchain-dev` Worker, GitHub Actions CI, manual `wrangler` deploys) and this
release adds no platform. Grok Build facts: `SOURCE_REV` in `02-architecture.md`.

## Environments

| Environment | Purpose | How it is reached | Deploy trigger | Data state |
|---|---|---|---|---|
| **Developer laptop, Claude Code** | authoring; existing hook behaviour must not change | this repo, plugin at project scope | n/a | `.checkpoints/` tracked |
| **Developer laptop, Grok Build** | the A5 acceptance environment; the only place Grok-side behaviour is observed | `grok` CLI ≥ the version pinned in `tests/fixtures/grok-acceptance/pin.json`, SuperGrok login or `XAI_API_KEY` | `scripts/grok-acceptance.mjs` (owner-run) | a throwaway consumer repo created by the script, enrolled with `/oc-enroll` |
| **CI (GitHub Actions)** | Vitest, `astro check`, site build, Playwright, Lighthouse; hook fixtures via `npm run test:hooks` | every PR | n/a | no Grok CLI, no xAI key, by design |
| **staging.opchain.dev** | preview of the `/install` Grok flow and the `oc-grok-api` skill page | `npm run deploy:staging` from reviewed `origin/main` | manual | live |
| **opchain.dev** | production | `npm run deploy` after the signed `v2.2.0` tag | manual | live |
| **Public mirror** `asfbay-bit/opchain-skills` | what `claude plugin marketplace add` *and* `grok plugin marketplace add` fetch | `mirror-public.yml` on push to `main` touching `skills/`, `plugins/`, `.claude-plugin/` | automatic | force-push snapshot |

## CI/CD Pipeline

```
PR ─► pretest: gen-route-spec --check, gen-when-to-use --check (NEW), gen-catalog,
     check-skill-contracts (37 skills, §7 incl. oc-grok-api)
  ─► vitest (incl. tests/update-opchain.test.js grok target cases,
     tests/grok-stop-hook.test.js, tests/flags-registry.test.js for the new flag,
     tests/findings-schema.test.js for `reviewer`)
  ─► npm run test:hooks (test-gate.cjs: GATE-01…12 ×2 envelopes; test-suggestion.cjs)
  ─► astro check, site build (install.astro renders flow 5 only when the flag default is true)
  ─► Playwright e2e (install page: flow count matches the flag; skill page /skills/oc-grok-api)
  ─► Lighthouse budgets (install page grows one section: watch Best Practices + a11y)
  ─► evidence:pr (pr-docs-v1 + pr-readiness-v1 handoffs bound to HEAD tree)
merge ─► mirror-public.yml ─► (laptop) acceptance ─► deploy:staging ─► eyeball ─► tag ─► deploy
```

What CI **cannot** verify, and where it is verified instead:

| Claim | Why CI cannot | Where |
|---|---|---|
| The gate denies on Grok Build | needs the `grok` binary and a login | `grok-acceptance.mjs` step 4 (AC-3.2), golden output committed |
| Stop `additionalContext` from a plugin hook reaches the agent | same | step 5 (AC-1.1) |
| Grok invokes the right skill from `when-to-use` | same, plus paid or logged-in calls | `route-eval grok` (AC-3.3), report committed under `docs/evidence/` |
| `/mcp` reachable from xAI's servers | paid API call; Bot Fight is edge behaviour | B5 transcript (AC-4.4) |

Golden outputs are JSON with volatile fields (`sessionId`, timestamps, token
counts, cost) stripped by the script before comparison; the pin file records the
`grok --version` and `SOURCE_REV` they were taken against. A run against a newer
Grok that changes a golden is a spec review item, not a quiet re-record.

## Install, update and trust — the consumer path on Grok Build

```
grok plugin marketplace add asfbay-bit/opchain-skills
grok plugin install opchain --trust        # trusts the plugin: hooks, skills, commands load
cd <repo> && grok --trust                   # or /hooks-trust inside the TUI: trusts the folder
/oc-enroll                                  # installs the Git-side commit verifier (unchanged)
grok inspect --json                         # verify: plugin opchain, 37 skills, 4 hook events, trusted
```

Two trust steps, both required and both silent when skipped; the `/install` copy
and `oc-update doctor` are the two places a missing one becomes visible.

### `oc-update --target=grok`

| Behaviour | Today (`claude` / `codex`) | v2.2 (`grok`) |
|---|---|---|
| Skill directory written | `.claude/skills` / `.agents/skills` | `.claude/skills` (Grok reads it; no new dir) |
| Receipt | `files`, `version` | + `runtimes: [...]` (optional, additive) |
| `--with-plugins` | refused when the install is Codex-only | allowed; adds the plugin at project scope as for Claude |
| CLI step after skills | `claude plugin update` when `claude` on PATH | + `grok plugin update opchain` when `grok` on PATH and the receipt lists `grok`; exit 4 on failure, skills unaffected |
| AGENTS.md managed section | written | **unchanged text** (owner decision: no AGENTS.md change) |
| `doctor` surfaces | global, repo-local ×3, plugin cache, worktrees | + `~/.grok/plugins/` (trusted), `./.grok/plugins/` (needs trust), `grok inspect --json` trust state; findings `grok-folder-untrusted`, `grok-plugin-not-loaded` |
| Update-check hook | compares `/skills.json` `catalogVersion` with installed `version:` | unchanged; runs on Claude Code only (Grok ignores SessionStart stdout). The Stop hook's first-session block carries the same "update available" line on Grok. |

Tests: `tests/update-opchain.test.js` (target parsing, receipt `runtimes`,
`--with-plugins` with grok), `tests/update-plugins.test.js` (the `grok` CLI step
with a fake binary on PATH, exit 4), `tests/update-doctor.test.js` (new surfaces,
`inspect --json` fixture).

### `/install` flow 5 behind `site.feature.grok-install`

- Registry entry: boolean, **default false** at merge; the release cut flips it to
  true in the same PR that records the AC-3.x evidence (decision Q6).
- `install.astro`: `grokInstallEnabled = defaultFor("site.feature.grok-install")`;
  the h1 count ("Four flows." / "Five flows.") and the description string follow
  the flag like the Codex flow does. Section content: plugin path (recommended),
  zip path (`.claude/skills`, read natively), the two trust steps, `/oc-enroll`,
  verification with `grok inspect --json`, and the model-claim line ("runs on Grok
  Build, with whichever model Grok Build is set to; the skills were measured on
  `grok-build-0.1`/`grok-4.7`" — exact wording lands with AC-3.3's result).
- Lighthouse: every route gates at `error`; the install page gains one section
  and two copy buttons with `aria-label`s containing their visible text (#691).
- Playwright: the flow count assertion reads the flag default from
  `site/src/lib/flags/build-defaults` so flipping the flag does not break e2e.

## Database Migrations

None. No database.

## Monitoring & Observability

Nothing new is deployed, so Canary and Deploy lag are unchanged. Two things to
watch after the release:

| What | How | Threshold |
|---|---|---|
| `/mcp` requests from xAI user agents challenged | Cloudflare security events (dashboard), filtered to `/mcp` | any challenge on the B5 test's response id → runbook entry |
| Grok installs | `oc-update` telemetry already records the target when consent is on; `runtimes` joins the receipt, not the beacon (no new telemetry field without the consent copy changing) | informational |

## Backup & Recovery

- **Site:** `npx wrangler rollback <deployment-id>` as today.
- **Plugin (consumers):** the marketplace is a force-pushed snapshot; a
  consumer who hits a 2.2 hook regression reinstalls from the previous tag's
  snapshot or disables the plugin. Whether `grok plugin install opchain@<version>`
  pins a version is **unverified**; the `/install` copy does not promise it.
- **Kill switch for the Grok Stop channel:** `OPCHAIN_GROK_STOP_MODE=off` in the
  consumer's environment stops `grok-stop.cjs` from emitting anything; no
  reinstall needed.
- **`when-to-use` regression:** the key is ignored by Claude Code, so a bad
  value only affects Grok triggering; `gen-when-to-use` regenerates from
  route-spec, and a revert of the overrides file is the fix.

## Secrets Management

| Secret | Scope | Rotation |
|---|---|---|
| `XAI_API_KEY` | owner laptop env only, for B5 and optionally A5 | revoke after the B5 run if it was minted for it |
| `MIRROR_TOKEN`, `CLOUDFLARE_*`, `LINEAR_API_KEY`, `ROADMAP_GITHUB_TOKEN` | unchanged | unchanged |

No new Worker secret: setting one would mint a deployment and fail Canary until
the baseline refresh (CLAUDE.md → "Secret changes"), and nothing here needs one.

## Release

- Lockstep bump to **2.2.0** across 37 skills, plugin, marketplace, `server.json`,
  `release-seal.json`; `oc-grok-api` enters at 2.2.0 (lockstep, like every oc-).
- `skills/CHANGELOG.md` entry: "2.2 — Grok" (the ow- entry staged for 2.2 moves
  under a "postponed" note; `OPCHAIN_SHIP_WORK` unset).
- The `/changelog` and site surfaces prepared for the ow- 2.2 are re-pointed
  (scope §8 "Ship vehicle"); that is release-ops work tracked in the
  oc-app-architect checkpoint `next_actions`, not a spec item.
- Signed tag before `npm run deploy` (`check-release-tag`); `publish-mcp-registry.yml`
  republishes `server.json` with the Grok wording.
- Baseline refresh after the deploy (`release-baseline.json`), as every release.

## Disaster Recovery Plan

RTO/RPO unchanged (static site + Worker; `wrangler rollback` ≈ 30 s). The new
failure class is "opchain misbehaves inside a consumer's Grok Build": recovery
is on their side (env kill switch, plugin disable, `oc-update` to the next
patch), which is why every Grok-side behaviour has an env switch and no
behaviour depends on a remote flag.

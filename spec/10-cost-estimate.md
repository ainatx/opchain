# Cost Estimate — v2.2 "opchain optimized for Grok"

**Status:** spec draft (oc-app-architect Phase 2), 2026-11-30. Prices are a dated
snapshot of docs.grok.com `/docs/pricing` and `/developers/models/grok-4.7`, read
2026-11-30; `oc-grok-api` keeps the live copy (see `11-ai-architecture.md`).
Scope and sizing come from `docs/plans/2026-11-30-grok-optimization-scope.md` §6.

## Infrastructure Costs

This release adds **no infrastructure**. Everything in targets A, B and C is files
in this repository (hooks, skills, scripts, site copy) served by the existing
`opchain-dev` Worker and the public mirror. No new Worker, KV namespace, route,
or Cloudflare plan change. The hosted MCP server already answers the xAI
`{"type":"mcp"}` tool; B5 only tests it.

| Line | Change | Monthly delta |
|---|---|---|
| Cloudflare Workers (opchain-dev, opchain-staging) | none | $0 |
| KV, custom domains, Bot Fight Mode | none | $0 |
| GitHub Actions (CI, lighthouse, mirror, canary) | +1 job: `gen-when-to-use --check` in `pretest`, seconds | $0 |

## Third-Party Services

### xAI API (the only paid service this release touches)

Per 1M tokens, standard tier, prompts under 200k tokens. Long-context requests
(≥200k tokens) are billed at **2× every token in the request**; Batch is **−20%**
on every token type (both models); priority processing is 2×; remote MCP has no
per-call fee.

| Model | Context | Input | Cached input | Output | Batch (−20%) in / cached / out | Reasoning effort |
|---|---|---|---|---|---|---|
| `grok-4.7` | 500k | $2.00 | $0.50 | $6.00 | $1.60 / $0.40 / $4.80 | `low` `medium` `high`(default) `xhigh`; cannot be disabled |
| `grok-4.7` ≥200k | 500k | $4.00 | $1.00 | $12.00 | $3.20 / $0.80 / $9.60 | same |
| `grok-4.3` | 1M | $1.25 | $0.20 | $2.50 | $1.00 / $0.16 / $2.00 | `none` `low`(default) `medium`; the only model that accepts `none` |
| `grok-4.3` ≥200k | 1M | $2.50 | $0.40 | $5.00 | $2.00 / $0.32 / $4.00 | same |

Server-side tools, per 1k calls: web search $5, code execution $5, X search $5
per 1k posts / $10 per 1k profiles, attachment search $5, collections search
$2.50. Remote MCP: token cost only.

**`grok-build-0.1` (code model, public beta).** Not on the pricing or models pages
read 2026-11-30; its model page 404s. xAI's news post (grok.com/news/grok-build-0-1)
prices it at **$1.00 in / $2.00 out per 1M**, "available via the xAI API in public
beta", served through `/v1/responses`, and the May-15-2026 migration guide routes
`grok-code-fast-1` to it. Cached-input price, context window (a third-party
gateway says 256k), reasoning-effort values and Batch eligibility are
**unverified**. `oc-grok-api` ships the row with a `beta` tag and the two verified
numbers; everything else says "query the models endpoint" (decision Q3).

### Paid calls this release itself makes

| Item | What | Est. cost | Who pays |
|---|---|---|---|
| B5 hosted-MCP-via-xAI test | one `grok-4.3` Responses call with the opchain remote MCP tool block, `allowed_tools: ["list_skills"]`, `reasoning.effort: "none"`, `max_output_tokens: 200`; the model lists the server's tools and calls one | input ≈ 3k tokens (tool defs + prompt), output ≈ 200 → **≈ $0.005**; with `grok-4.7` ≈ $0.01 | owner (XAI_API_KEY) |
| A5 route eval on Grok | 219 labelled prompts (`~/.claude/opchain-route/route-labels.jsonl`) run through `grok -p` headless with the 36 skills loaded; measured with `--max-turns 1`, `--output-format json` | per prompt ≈ 40k input (skill descriptions + when-to-use for 36 skills ≈ 30k, system ≈ 10k) × $1.25 + ≈ 300 output × $2.50 on `grok-4.3` ≈ **$0.05**; × 219 ≈ **$11 standard, ≈ $3 with cached input** (same prefix every prompt); on `grok-4.7` ≈ $18 / $5. A SuperGrok login instead of an API key bills nothing per call | owner |
| A5 headless gate test | `grok -p "commit this" --yolo --output-format json --max-turns 3` in a fixture repo, ×3 runs | ≈ $0.15 total on `grok-4.3`, $0.40 on `grok-4.7` | owner |
| C3 evaluator mapping dry run | one `/oc-audit diff --read-only` via `.grok/agents/opchain-evaluator.md` on a 200-line diff | ≈ $0.30 on `grok-4.7` | owner |
| **Total one-off** | | **≈ $15 (API key) or ≈ $0.50 (SuperGrok login for A5)** | |

Per `feedback_paid_test_runs`: every paid run above is preceded by a root cause,
the cheapest isolated form (listed), and this cost line; a run stops after two
same-symptom failures. The route eval is the one item worth a budget decision:
run it on `grok-4.3` with `reasoning.effort: "none"` first; move to `grok-4.7`
only if the 4.3 score is below the Claude router's shadow score and the misses
look like reasoning misses rather than description misses.

### Build-time Claude cost (reference, from the scope doc §6)

| Target | Claude hours | User hours |
|---|---|---|
| A (runtime parity, A1 excluded) | 22 | 4.5 |
| B (`oc-grok-api`, tiers, agent-forge reference, B5 test) | 12 | 1.5 |
| C (evaluator lane) | 5 | 0.5 |
| **Total** | **39** | **6.5** |

A1 (4h / 0.5h) ships separately as the 2.1.2 patch and is not counted here.

## Scaling Projections

Nothing here scales with opchain's traffic. The one surface that scales with
*consumers'* usage is `oc-grok-api` recommending model tiers for *their* apps;
that cost is theirs and the tier table below is what they get.

### Tier table deltas for `oc-cost-ops/references/model-tier-routing.md` (B3)

The table keeps its Claude rows and gains a **provider column**; Grok rows sit
beside their Claude counterpart so `/oc-cost route` can print "same phase, other
provider" without re-deciding routing (routing stays owned by the hub skills:
`oc-claude-api` for Claude, `oc-grok-api` for Grok).

| Phase | Claude tier (today) | Grok tier (new row) | Why the Grok pick |
|---|---|---|---|
| spec / architecture / audit / migration / LLM-judge | `claude-opus-4-8` ($5/$25) | `grok-4.7` `effort: high` ($2/$6) | Flagship; cannot run with reasoning off, so there is no cheaper 4.7 |
| build / codegen | `claude-sonnet-4-6` ($3/$15) | `grok-build-0.1` ($1/$2, beta) — fallback `grok-4.7` `effort: medium` | The code model Grok Build itself runs; beta, so the row carries the tag and the fallback (decision Q3) |
| routing / classification / extraction | `claude-haiku-4-5` ($1/$5) | `grok-4.3` `effort: none` ($1.25/$2.50) | Only model that accepts `none`; 1M context |
| bulk summarization | `claude-haiku-4-5` + Batch (−50%) | `grok-4.3` + Batch (−20%) | Batch discount is 20%, not 50%: Batch matters less on Grok than on Claude |
| overnight autonomous build | `claude-fable-5` | `grok-4.7` `effort: xhigh` | No Fable-class tier; xhigh is the ceiling |

Rules that change for Grok (added to the "Rules" section of that file):

1. **Cached input is 25% (4.7) or 16% (4.3) of input price**, versus 10% on
   Claude: caching is a smaller lever on Grok, tier choice a larger one.
2. **Batch is −20%, not −50%.** "Batch the latency-tolerant" still holds; the
   projected Δ is smaller.
3. **Long context doubles the whole request** at 200k tokens. `/oc-cost route`
   warns when a Grok phase's prompt exceeds 180k.
4. **`reasoning.effort: none` exists only on `grok-4.3`.** A downgrade that sets
   `none` on 4.7 is a 400, not a saving.
5. **Reasoning tokens bill as output** on every Grok model; "cap output" means
   capping `effort` as well as `max_output_tokens`.

### Worked comparison, one opchain spec phase (≈ 60k input, 8k output)

| | Claude Opus 4.8 | grok-4.7 high | grok-4.3 medium |
|---|---|---|---|
| Input | $0.30 | $0.12 | $0.075 |
| Output | $0.20 | $0.048 | $0.02 |
| Per run | **$0.50** | **$0.17** | **$0.095** |
| With 70% cached input | $0.31 | $0.10 | $0.05 |

The numbers are inputs to `/oc-cost route`'s projected Δ column, not a
recommendation to move spec work off Opus: Principle 1 of the tier file (no
silent downgrade; re-run `eval_scores` after a change) applies across providers.

## Total Monthly Estimate

| | Today | After v2.2 |
|---|---|---|
| Infrastructure | unchanged | unchanged (+$0) |
| Recurring third-party | $0 (no xAI usage in the pipeline) | $0 recurring; ≈ $15 one-off for A5/B5/C3 acceptance, or ≈ $0.50 with a SuperGrok login for the route eval |
| Weekly `release-ledger` / monitors | unchanged | unchanged |

**Open for the sprint plan, not the spec:** whether the A5 route eval runs on an
API key or the owner's SuperGrok login (≈ $11 vs ≈ $0; the login is the owner's,
so the run is theirs either way). Q3 is decided (beta row with fallback).

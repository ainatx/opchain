# Integration Layer — v2.2 "opchain optimized for Grok"

**Status:** spec draft (oc-app-architect Phase 2), 2026-11-30. API facts are from
docs.grok.com (the docs.x.ai redirect target) read 2026-11-30: `developers/tools/remote-mcp`,
`developers/tools/function-calling`, `docs/guides/reasoning`, `docs/guides/structured-outputs`,
`developers/advanced-api-usage/prompt-caching/*`, `developers/advanced-api-usage/batch-api`,
`docs/api-reference#responses`, `docs/rate-limits`, `docs/pricing`. Items the pages do
not state are marked **unverified**.

## Third-Party Services

| Service | Role in this release | Auth | Owner of the integration |
|---|---|---|---|
| **xAI API (Responses)** | The provider `oc-grok-api` designs for; the B5 test client | `XAI_API_KEY` (owner laptop only) | oc-grok-api (B1), B5 test |
| **Grok Build CLI** | Runtime under test (A5), headless reviewer (C) | SuperGrok login or `XAI_API_KEY` | A5 acceptance script |
| **`grok-build-plugin-cc`** | Claude Code → Grok reviewer bridge (C2) | Grok's own | oc-code-auditor `reviewer` field |
| **GitHub (mirror, marketplace)** | Unchanged: `asfbay-bit/opchain-skills` serves both `claude` and `grok plugin marketplace add` | `MIRROR_TOKEN` (existing) | mirror-public.yml |
| **Cloudflare (Worker + Bot Fight Mode)** | Hosts `/mcp`; may challenge xAI's MCP fetcher | existing | B5 risk |

### xAI Responses API — the contract `oc-grok-api` teaches

Endpoint `POST https://api.x.ai/v1/responses` (US regional endpoint
`https://us.api.x.ai/v1` at 1.1×). OpenAI-compatible shape.

| Concern | Field / behaviour | Note |
|---|---|---|
| Multi-turn | `previous_response_id` | Responses stored **30 days**, then deleted. Cannot be combined with `instructions`. `store` (boolean) controls storage; default **unverified**. |
| Tool results | input item `{"type":"function_call_output","call_id":<item.call_id>,"output":<string>}` | All results for one round go in one request. |
| Reasoning items | returned with `encrypted_content`; pass them back **unchanged** in the next `input`, or use `previous_response_id` | `include: ["reasoning.encrypted_content"]` enables it; `grok-4.7` returns it always. Altered ciphertext → 400; another team's ciphertext silently ignored. |
| Reasoning effort | `reasoning: {effort}` | `grok-4.7`: `low\|medium\|high(default)\|xhigh`, cannot be disabled. `grok-4.3`: `none\|low(default)\|medium`. **`none` on any model but 4.3 → 400.** Reasoning tokens bill as output. |
| Tool choice | `tool_choice`: `"auto"` (default) \| `"required"` \| `"none"` \| `{"type":"function","name":"…"}` | Chat Completions wraps the name differently; `oc-grok-api` teaches Responses only. |
| Parallel calls | `parallel_tool_calls` default true | Set false for sequential loops. |
| Output cap | `max_output_tokens` | Visible output only; **defaults to 128,000** when unset. Set it. |
| Structured output | `text.format: {"type":"json_schema","name":"…","schema":{…},"strict":true}` | Tool schemas are always strict. Rejected (400): empty `enum`/`anyOf`, `false` property schemas, array-form `items` (use `prefixItems`), recursive `$ref` via `definitions` (use `$defs`), regex with backreferences, `\p{}`, `\b`. `additionalProperties` defaults to false when `properties` is declared. |
| Server-side tools | `web_search`, `x_search`, `code_interpreter` (REST; SDKs say `code_execution`), collections, image generation | Mix freely with client function tools; ≤ 1,000 tools per request; function `parameters` root must be an object. Per-1k-call prices in `10-cost-estimate.md`. |
| Prompt caching | automatic per server; set `prompt_cache_key` (body) or header `x-grok-conv-id` to route repeats to the same server | Without a key you "often pay full input price on a cache-cold server". `prompt_cache_key` wins when both are set. Cache breaks from the first edited/removed/reordered earlier message. Hits reported in `usage.input_tokens_details.cached_tokens`; cached tokens still count toward TPM. Minimum prefix **unverified**. |
| Batch | JSONL to `/v1/responses` (and chat, images, videos) via the Batch API | −20%; best-effort ≤ 24h; 50k requests / 200 MB per file, 25 MB per request; does not count toward rate limits; multi-turn needs a new batch. |
| Rate limits | per model RPS + TPM by spend tier (T0 $0 … T4 $5,000, never downgrade); 429 on excess | `grok-4.7` T0: 150 RPS / 50M TPM; `grok-4.3` T0: 37 RPS / 10M TPM. Retry with exponential backoff (`2 ** attempt`). |
| Models | `grok-4.7` (500k), `grok-4.3` (1M), `grok-build-0.1` (code; see `11-ai-architecture.md`) | `grok-code-fast-1` routes to `grok-build-0.1` since 2026-05-15. |

One inconsistency on xAI's side, recorded so nobody "fixes" it: the Responses
schema's `tools` description says "only functions and web search are supported",
while the tools pages and the batch examples show `x_search`, code execution and
`mcp`. The tools pages are what works; `oc-grok-api` cites them.

### Remote MCP tool block (B5 and the `oc-grok-api` MCP section)

```json
{ "type": "mcp",
  "server_url": "https://opchain.dev/mcp",
  "server_label": "opchain",
  "server_description": "opchain skill catalog and checkpoints",
  "allowed_tools": ["list_skills", "get_skill"] }
```

- `server_url` and `server_label` required; `server_description`, `allowed_tools`,
  `authorization` (sent as the `Authorization` header) and `headers` optional.
  Native xai SDK names: `allowed_tool_names`, `extra_headers`.
- **`require_approval` and `connector_id` are not supported** (xAI says so). Every
  MCP call is unattended: `allowed_tools` is the only control, and omitting it (or
  an empty list) injects **every** tool the server exposes into the model's
  context. `oc-grok-api` makes `allowed_tools` mandatory in its template.
- Transports: Streamable HTTP and SSE only. `/mcp` is Streamable HTTP, public,
  unauthenticated, CORS-open.
- Remote MCP has no per-call fee; token cost only. Limits on servers per request
  **unverified** (docs show three in one example).

### Grok Build ↔ opchain hosted MCP (already works, documented only)

`[mcp_servers.opchain]` with `url = "https://opchain.dev/mcp"` in
`~/.grok/config.toml`, or the existing Claude-format `.mcp.json`, which Grok reads
from the project root. No `type` key is needed (transport is chosen by `url` vs
`command`). The stdio alternative is `mcp/local-server.mjs` with `command`/`args`,
unchanged.

## Webhook Patterns

### Inbound

None. opchain receives nothing from xAI.

### Outbound

None added. (`POST /api/feedback` → Linear/GitHub is unchanged and out of scope.)

## Data Sync Strategy

| Data | Source of truth | Derived copy | Drift gate |
|---|---|---|---|
| Skill triggers for Grok (`when-to-use`) | `plugins/opchain/hooks/route-spec.json` (itself generated from frontmatter + overrides) | `skills/<id>/SKILL.md` frontmatter | `gen-when-to-use --check` in `pretest`/`prebuild` |
| Grok model prices and parameters | docs.grok.com pricing + model pages, **dated snapshot** in `oc-grok-api/references/pricing-reference.md` | `oc-cost-ops/references/model-tier-routing.md` Grok rows cite that file | `last_reviewed` in governance frontmatter; the accuracy-contract rule (query the models endpoint when in doubt) |
| Grok Build runtime facts | `SOURCE_REV` of `xai-org/grok-build` user guide | `02-architecture.md` glossary, `orchestrator.md` §3 runtime note | A5 acceptance pins the observed behaviour; a mismatch is a spec change, not a silent edit |
| Hosted MCP tool list | `src/generated/mcp-catalog.json` → live `tools/list` | `allowed_tools` example in `oc-grok-api` and `/install` | `tests/mcp-server.test.js` already pins the tool names |

## API Credential Management

| Credential | Where it lives | Where it must never be |
|---|---|---|
| `XAI_API_KEY` | owner laptop shell env for the B5 test and (optionally) the A5 route eval; `oc-grok-api` tells consumer apps to use their platform's secret store | this repo, `.dev.vars`, GitHub Actions, the Worker. CI never calls xAI. |
| SuperGrok login | the owner's `grok` CLI session | n/a |
| MCP `authorization` | not used: `/mcp` is public | — |
| Grok Build trust | per folder on the owner's machine (`--trust`, `/hooks-trust`) | not a credential, but the `/install` copy treats it as the step people skip |

Retry and backoff for consumer apps: 429 → exponential backoff with jitter;
reasoning and cached tokens count toward TPM, so a tight loop on `grok-4.7` at
`xhigh` hits TPM before RPS.

## Risk: Bot Fight Mode vs xAI's MCP fetcher (B5)

Cloudflare Free-plan Bot Fight Mode challenges automated-looking requests at the
edge, selectively (`docs/runbooks/cloudflare-challenge.md`): GitHub Actions
probes are challenged, local `curl` usually is not, and a WAF Skip rule cannot
exempt it. xAI's servers fetching `/mcp` may be challenged the same way, in which
case the Responses call returns an MCP tool error (or the model reports it could
not list tools) rather than a 403 to the caller.

Test (one paid call, ≈ $0.005 on `grok-4.3`, recipe in `06-testing.md` AC-4.4):
the model is asked to list the opchain server's tools and call `list_skills`.
Outcomes:

- **Pass:** tool list and a `list_skills` result appear in the response's
  `output`. Document the block on `/install` (Grok flow and Codex flow) and in
  `server.json`'s description; `oc-grok-api` ships the recipe as its MCP example.
- **Challenged:** record the response id and the Cloudflare event in the runbook
  (same section as the GitHub probes). Do **not** add a Skip rule, a
  `workers.dev` bypass, or a plan upgrade for this (runbook rules). Ship without
  the "works from the xAI API" claim; `oc-grok-api` keeps the MCP section with the
  caveat and the stdio fallback for Grok Build itself (which is unaffected: the
  CLI runs on the user's machine).

Either outcome is a documented fact, not a release blocker.

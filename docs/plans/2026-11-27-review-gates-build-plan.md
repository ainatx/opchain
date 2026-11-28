# Opchain review gates: build plan (revised)

**Date:** 2026-11-27 · **Status:** DRAFT, awaiting owner decisions (see Open questions) · **Supersedes:** the seven-step draft of the same date

Build it in twelve steps across four waves. Everything ships switched off, runs report-only first, and becomes blocking only after a go/no-go. The first draft scored about 51 of 100 against the rubric in the last section, mainly because neither gate named the mechanism that makes it hold. This revision names those mechanisms and adds the rollout the draft left out.

## Dan's guide in brief

Dan's guide (`opchain-hard-gated-reviews.md`, Nov 27) targets Opchain v2.1.1. Its rule: the model family that wrote a spec or a patch never approves it, and a weaker model from the same family doesn't either. It keeps Opchain's checkpoints, candidate identity and evidence pipeline, and adds gates at the four places where Opchain approves its own work.

| Spot | Where the same model approves itself | What the code shows | Dan's fix |
|---|---|---|---|
| 1. Same-session review | The Phase 6 Evaluator grades the Generator's sprint, and code-auditor's Auditor, Fixer and Verifier all run in one session | Confirmed (`skills/oc-app-architect/SKILL.md:505`, `skills/oc-code-auditor/SKILL.md:319-320`) | A shared runner, `dispatch-review.mjs`, that sends the work to a different model family in a fresh read-only process |
| 2. No plan lint | Nothing checks spec stubs, sprint plans or sprint contracts | Confirmed. The stub check is "specified, not yet wired" (`SKILL.md:196`); the detector exists (`scripts/scaffold-spec.mjs:165`) but nothing calls it | `lint-plan.mjs`, a stage-aware linter plus a canonical digest of each stage's files |
| 3. Soft plan approval | Spec, design, punch list and sprint plan pass on the user's approval alone, with no independent check; the sprint contract is negotiated with the same-session Evaluator | Confirmed (`SKILL.md:288-292`, `:420-421`, `:481-485`). The "≥ 6/10" bar at `:455` grades built sprint code, not plans | A different-model critic that ends GO or NO-GO, up to five rounds, pinned to the digests; Generator work is refused without a fresh GO |
| 4. No cross-model check at merge or deploy | PR and deploy gates accept verdicts from the authoring model | Confirmed. PRs need only `pr-docs-v1` and `pr-readiness-v1`; deploys need the two native audits (`scripts/lib/release-evidence.mjs:25-34`) | A `cross-model-diff-review-v1` verdict bound to the reviewed change, required at PR and deploy |

## What the code check changed

Checked against `ainatx/opchain` main at `aabf0d30`. These findings shape the steps below.

**The gates need a mechanism the first draft did not name**

- **A committed verdict file proves nothing by itself.** The evidence reader checks producer, candidate, policy and verdict only (`release-evidence.mjs:99-113`). Nothing records who wrote a file, which model wrote the change, or which model reviewed it. The draft's test "a hand-written local PASS fails CI" needs a signature.
- **This repo's PR checks are judged by the PR's own code.** `ci.yml` runs the head's copy of the verifier, policy and reader (`.github/workflows/ci.yml:46-47`, `:59`), and a `pull_request` workflow runs the PR's copy of the workflow file. A PR can remove a check for itself. Consumer CI differs: it runs the base branch's vendored runtime.
- **The laptop deploy reads committed files only** (`scripts/deploy.mjs:603`). A verdict that exists only as a GitHub check run is invisible to it.
- **Nothing can refuse an edit.** `checkpoint.mjs` has no phase transitions to hook (`:1049-1155` are free-form field writes), and writing the checkpoint JSON directly is a documented path. The plugin's only PreToolUse hook matches Bash and blocks once (`plugins/opchain/hooks/hooks.json:25-36`). The boundaries that hold today are the commit verifier, the pre-push guard, PR CI and the deploy wrapper.
- **Skill text does not enforce.** The 2026-10-08 audit measured 0 of 229 PRs entering oc-git-ops in the deftwright consumer repo and found that only commit and CI checks changed behaviour. A skill rewrite documents a gate; it is not the gate.

**Today's plans and contracts would fail the new lint**

- No tracked `sprint-plan.md` has frontmatter, and the skill's sprint-plan and contract templates (`SKILL.md:387-408`, `:463-479`) have no Proof, Rollback, Depends on or Touches fields. None of the tracked `contract.md` files has fail-first wording.
- The oc- pipeline cites `### AC-n.m` blocks (`SKILL.md:618-623`) but nothing in it writes them; the format is defined only in the withheld ow- catalog.
- This repo has no root `spec/`, `sprints/sprint-plan.md` or `templates/` directory. Its own plans sit at paths like `sprints/release-2.1/sprint-plan.md`.

**Reviewer setup is not in place**

- `codex` is not on PATH (only an alpha build inside ChatGPT.app, signed in with a ChatGPT login) and `devin` is not installed. The repo has no model key in Actions secrets. A ChatGPT login cannot be used in CI.
- With Codex as the only route, a GPT-authored PR has no permitted reviewer. Codex is used on this repo (a `codex/` branch has merged) and heavily in consumer repos.
- About a third of recent commits on main carry no `Co-Authored-By` trailer, so the author's model family is often unknown.
- The laptop's Codex config runs with full access and loads the Opchain plugin and its hooks. A fresh-context review needs `--ignore-user-config`, `--ephemeral` and `--ignore-rules`.

**The evidence pipeline has rules the gate must fit**

- This repo has no `opchain-evidence.yml`. Its PR evidence step is in `ci.yml:48-59`. The template under `plugins/opchain/templates/` is for consumer repos.
- The ruleset on main requires four named jobs with strict up-to-date, zero approvals and no code-owner review. A new job is not a merge requirement until the owner adds it. Strict mode means every sibling merge forces a rebase.
- The same ruleset requires linear history and allows squash and rebase merges. Merge commits cannot land, and multi-commit landings can: v2.1.1 landed as two commits.
- The evidence step is skipped for Dependabot-authored PRs in both workflows (`ci.yml:55`, template `:101`). The repo is public, so fork and Dependabot PRs get no secrets under the `pull_request` trigger.
- Checkpoint-only evidence PRs (for example `084b5826`) have an empty diff once `.checkpoints/` is excluded. A gate that refuses empty diffs would block them.
- The handoff store exists only for policies listed in `REQUIRED.pr` (`release-evidence.mjs:52`), and `prune-handoffs` at release deletes store files not bound to the release candidate. Adding a policy to `REQUIRED.pr` applies it at once to the PR that adds it and to every open PR, and breaks pinned tests.
- The guide's pinned diff uses `--full-index`, so its hash changes whenever main touched any file the PR touches, even when the change itself is identical. Hot files here (bundle copies, runtime lists, `package.json`) are touched by most PRs.

**Shipping is more than a manifest entry**

- A new script reaches users through up to three lists, each a different hop: `scripts/runtime-manifest.json` (skill bundles), `RUNTIME` in `scripts/sync-plugin-skills.mjs:26-30` (plugin), and `RUNTIME_SOURCES` / `VENDORED_FILES` in `scripts/install-git-drivers.mjs` (the commit hook's runtime and consumer CI). Edits to bundled files need `npm run sync-bundles` then `npm run sync-plugin-skills`.
- The commit hook runs a copy of the verifier from the shared git directory, built from `RUNTIME_SOURCES` only. Anything the verifier imports must be in that list.
- Consumer repos get a new gate only after a release, a plugin update, `/oc-enroll --ci --force` and a merge to their base branch. Their deploy template has no evidence check at all.
- The public mirror publishes `skills/` and `plugins/` at every merge to main, so skill text must not cite a script before that script ships.
- The commit gate runs `npm test` under a 600-second per-check ceiling (`.bugcheck.json:51`). New tests must be fast and offline.

**The verdict bug is real but latent**

- The binder drops any earlier verdict for the same candidate whatever its policy (`scripts/checkpoint.mjs:1357`), and the lookup fails when two match. Both were reproduced. It has never fired here: all 26 code-auditor verdicts are `pre-deploy-code-audit-v1`. The key is the candidate (the tree minus `.checkpoints/`), not the commit.
- The code gate does not depend on this fix. It is still worth fixing first as its own change.

Not verified: the Devin flags `--process-model` and `ACP_BACKEND` (absent from Devin's reference), the exact shape of Codex's "model rerouted" signal and whether Codex reports the served model, how `codex exec --sandbox read-only` behaves on GitHub runners, and API prices.

## Design decisions

These are the defaults the steps assume. Each one that is the owner's call is repeated under Open questions.

### Code gate: a CI-signed verdict, verified by a workflow the PR cannot edit

1. **Signer.** A workflow defined on main, started by `workflow_dispatch` when the PR is ready, with two jobs on separate runners:
   - `review` runs the other-family reviewer. Its environment holds only the model key. It reads the PR as data: no `npm ci`, no PR scripts.
   - `sign` recomputes the change hash and author families itself, takes only the verdict and findings from `review`, and signs with an Ed25519 key. Its environment holds only the signing key.
   - Both environments allow the selected branch `main` only. A dispatch from a PR branch fails before any step runs. This repo's `production` environment already uses that rule.
   - The dispatch inputs are the PR number and a full head SHA. Both jobs use that SHA and one merge base resolved up front. `review` outputs the hash of the exact diff file it gave the reviewer, and `sign` refuses unless its own hash matches, so a push during the review cannot change what gets signed.
2. **Binding.** The verdict is bound to `projected_diff_sha256`, the hash of the guide's pinned diff. It survives a rebase only when main touched none of the PR's files; otherwise a new review is needed. Receipts also record `git patch-id --verbatim`, which is stable across those rebases, and the go/no-go decides whether a patch-id match is enough.
3. **Storage.** The signed verdict is uploaded as a run artifact. The author's session fetches it with `gh run download` through a new binder verb that verifies the signature before writing `.checkpoints/reviews/signed/<change-hash>/<kind>-<family>.json`. The reader collects every file for the hash it recomputed, so two family verdicts and a waiver can sit side by side and a reused branch name overwrites nothing. CI never pushes. This path is outside the handoff store, so it needs no `REQUIRED` row and release pruning leaves it alone.
4. **Verifier.** A second workflow defined on main, triggered by `pull_request_target`, holds no secrets and runs no PR code. It runs main's copy of the reader against the PR head's tree as data. The trust file, mode and allowed models always come from the default branch, whatever branch the PR targets, so one head SHA gets one answer. The owner adds its job name to the ruleset when the gate goes blocking. This is the guide's protected CI job, and it also runs for fork and Dependabot PRs.
5. **Trust file.** `.opchain/review-trust.json` on the base branch holds the mode per stage (`off`, `report`, `require`), the public keys, and the allowed reviewer models with a minimum effort per family. No file on the base means off, so consumers, the mirror and today's pinned tests see no change. A file that is unparseable, names an unknown mode, or says `require` with no keys is a failure, not off.
6. **Author family.** Read per commit from `Co-Authored-By` trailers on the reviewed range. When every commit names a recognised model and all name one family, Claude goes to Codex and GPT goes to Claude. Any commit with no trailer, a human-only trailer or an unrecognised model makes the whole range unknown. Unknown and mixed ranges get both families, and both signed verdicts are required. A dispatch input can never set the family.
7. **Deploy.** The reader walks first-parent commits from the last deployed SHA in `.github/monitoring/release-baseline.json` to HEAD. Each non-empty change needs a signed PASS or an approved waiver in the tree. Checkpoint-only commits count as nothing to review. When one commit matches no verdict, the walk tries the run of consecutive commits ending there and accepts a verdict whose hash equals the diff across the run; that covers rebase and fast-forward landings. A floor that is not an ancestor of HEAD is a failure. On an off-main staging preview, the branch's own commits are one change matched against the PR's verdict.
8. **Waiver.** A separate job in a third environment that has the owner as required reviewer and its own key. A waiver is bound to one change hash and records who dispatched it. The reader prints every waiver at PR stage and at deploy.
9. **Repeat reviews.** Attempts are counted per PR across hashes, including cancelled and failed runs, because one added blank line gives a new hash. The signer signs non-PASS verdicts too and puts every earlier verdict in the payload. In `require` mode the reader fails a PASS that follows three non-PASS reviews on the PR unless a waiver covers it, and prints the history at PR stage and at deploy.
10. **Gate paths.** The trust file lists the paths that make up the gate, with a floor fixed in main's reader: `.github/workflows/**`, `.opchain/**`, `.github/monitoring/release-baseline.json`, the reader, the binder, the commit verifier, `scripts/deploy.mjs`, `scripts/install-git-drivers.mjs`, and their bundled copies. The reader recomputes which of them a change touches from the diff, not from the payload, and in `require` mode refuses such a change without a waiver.

### Plan gate: digest-pinned approval records, checked where enforcement already holds

1. **Record.** A GO is one tracked file per stage and subject under `.checkpoints/plan-gate/`, shaped as a verdict whose candidate is the stage digest. Parallel lanes write their own contract records without touching the Master checkpoint.
2. **Decision.** One pure function, `decide()`, runs offline with no model call in the commit verifier and in the verifier workflow above. It refuses when a change touches build paths and a governing stage has no GO for its current digest.
3. **Governance.** Read from the tree, not from a checkpoint phase:
   - Build paths are everything outside the plan roots, `.checkpoints/` and the docs paths listed in the config.
   - A branch is governed when its tree holds a v2 plan or contract under a plan root that is not on the legacy list, unless its status is retired, superseded or reference. Governance is by branch, not by the contract's Touches line, so an author cannot narrow it. Each governing contract needs a GO.
   - CI compares the branch with its merge base and refuses a status change to an exempt value, or a move out of a plan root, in a range that also touches build paths. Parking a contract after a NO-GO is not a way out.
   - The contract's frontmatter names its plan, and the plan names its spec directory. That covers quick-start and non-canonical paths.
   - A plan or contract under a plan root that is neither v2 nor on the legacy list is refused, so omitting the schema line is not a way out.
4. **Config.** `.opchain/plan-gate.json`, read from the base branch (HEAD at commit time): mode (`off`, `shadow`, `require`), plan roots, docs paths, scope, and the owner-reviewed legacy list. The mode does not live in `.bugcheck.json`, which is read from the candidate tree.
5. **Validation.** `check-plan-gate.mjs run` requires `--caller-model` and stores it in the record. A record counts only if its reviewer family differs from that author family and its receipt exists under `.checkpoints/reviews/`.

### What the two gates do not prove

- The signature proves that main's workflow ran a reviewer of the recorded family on exactly this change. It does not prove the review was good; text in a diff can steer a reviewer.
- Any token with write access can request a review. An admin token, which the owner's agents hold, can approve a waiver, change an environment or edit the ruleset. Those actions leave a visible record; nothing prevents them.
- Trailers are written by the author. A session that writes a false trailer gets a same-family reviewer. Only reviewing every PR with both families removes that.
- With zero required approvals, a merged PR can still weaken the gate's own files for later PRs. The gate-paths rule makes that need a waiver; it does not make it impossible.
- A required check is matched by name. Whether a same-named job added by a PR can satisfy it is unconfirmed; step 7 probes it.
- The Phase 6 Evaluator and the auditor's Verifier still run in the author's session inside their loops. The cross-model check happens at the plan gate and the PR gate, not inside each loop round.
- Until the verifier workflow is a required check, a PR in this repo that edits the reader or `ci.yml` skips the gate in that same PR.
- A verdict reviews the change, not its interaction with whatever main gained since. Ordinary CI covers the merged result.
- `.checkpoints/` is outside the reviewed change. A hand-written `pr-docs-v1` or `pr-readiness-v1` PASS is as possible as it is today.
- Plan-gate records are unsigned. They prove that an approval record exists for the exact plan text, that the text passes lint, and that the recorded reviewer is another family. They do not prove another model wrote the record. This matches the guide, which treats local plan approvals as developer guardrails.
- With scope "declared", a build with no plan files at all is not gated.
- At commit time the plan-gate config comes from the branch's own history. The copy CI reads from the default branch is the one that holds.
- The plan gate refuses commits and merges, not edits.

## Build order

Size is by scope: S changes one or two existing files, M adds one script with its tests, L adds several scripts plus CI or skill wiring.

Three rules apply to every step:

- A script that a listed file imports joins the same lists in the same PR, behind mode off. Standalone CLIs stay unlisted until step 11.
- No `SKILL.md` or `orchestrator.md` edit lands before step 11, because the mirror publishes at merge. Templates under `references/` can land earlier.
- Every step that touches a bundled file ends with both sync commands.

| Step | Build | Closes | Needs | Size |
|---|---|---|---|---|
| 0 | Owner setup and decisions | prerequisite | none | owner |
| 1 | Verdict keying fix | today's latent bug | none | S |
| 2 | Canonical change hash | spot 4 prerequisite | none | S |
| 3 | Plan-gate library: stage digests and the spec-stage lint | spot 2 for specs | none | M |
| 4 | Review runner: Codex route, then Claude route | spot 1 | 0 for the live runs | L |
| 5 | Local code review, report-only | spot 4, unsigned | 2, 4 | M |
| 6 | Signer workflow and one live signed review | spot 4 | 0, 5 | M |
| 7 | Reader and deploy check, then the verifier workflow, in report mode | spot 4 | 2, 6 | L |
| 8 | v2 plan and contract templates with the roadmap and contract lint stages | spot 2 for plans and contracts | 3 | M |
| 9 | Plan gate in shadow: critic loop, approval records, `decide()` at commit and in CI | spot 3, spot 1 for plans | 3, 4, 7, 8 | L |
| 10 | Go/no-go, then switch each gate to blocking | all four | 7, 9 | S |
| 11 | Skill text, packaging, release and consumer rollout | reach | 7, 9; 10 for site copy | L |

### Step 0: owner setup and decisions

Wave 1 can start without this. Steps 4 and 6 cannot finish without it.

- Answer the open questions below.
- Put a pinned `codex` on PATH and confirm the login lists the reviewer model.
- Create an OpenAI API key for CI with a spend cap, and an Anthropic API key for the Claude route.
- Generate the Ed25519 key pairs on your own machine, as `scripts/gen-did.mjs` does for the DID key.
- Create three GitHub environments: review (model keys), sign (signing key) and waiver (waiver key, owner as required reviewer). Set each to "Selected branches and tags" with the single branch `main`, not "Protected branches only".
- Approve each paid run after seeing its cost: the laptop smoke run, the first CI run, a budget for the report period, and a budget for plan-critic rounds. Set a dollar ceiling per PR once step 5 has priced a review.
- At step 10, add the verifier job's name to the ruleset on main.

### Step 1: verdict keying fix

- Filter the binder's dedup by `payload.policy` (`scripts/checkpoint.mjs:1357`), following the existing `acceptance.checks` pattern at `:1622-1627`.
- Select by policy in the reader (`release-evidence.mjs:115-119`). Keep the existing skill-keyed check ids; tests pin them.
- Keep "more than one match within a policy fails". The guide's latest-wins conflicts with the documented fail-closed rule (`tests/audit-state/c1-state-contract.test.js:98-104`).
- Leave `src/lib/mcp/checkpoint-contract.js` alone. It needs no change and it is Worker source.
- Update the handoff usage text, `.checkpoints/README.md` and `state-contract-v1.md`.

Done when:

- Two policies bound to one candidate both survive and each is found.
- A second policy's entry no longer makes the first policy's read fail.
- Rebinding the same policy replaces it; two entries for one policy still fail.

### Step 2: canonical change hash

- Add `projected_diff_sha256` inside `release-evidence.mjs`, so the five-file vendored runtime needs no new import.
- Take the head SHA as an explicit argument and hash `merge-base(<base>, head)..head`. The base comes from the reader's fixed base list, never from a caller flag. In PR CI the checkout is GitHub's synthetic merge commit, so HEAD is the wrong input.
- Use the guide's pinned flags and exclude only `.checkpoints/`. Also pin `-U3`, `--inter-hunk-context=0`, `--src-prefix=a/`, `--dst-prefix=b/`, `--diff-algorithm=myers` and `--no-color`, read attributes from an empty tree, and neutralise `diff.orderFile`, `diff.suppressBlankEmpty` and `core.quotePath`. The hash is computed on three machines and those settings change it.
- Also return `git patch-id --verbatim` of the same diff.
- Report an empty change as "empty". Callers decide what it means: the local gate refuses it, and the reader treats it as nothing to review.

Done when:

- The hash is the same under `core.abbrev` 7 and 40, `diff.renames`, `diff.noprefix`, `diff.mnemonicPrefix`, `diff.context=1`, a custom `diff.srcPrefix`, and a worktree `.gitattributes` that sets a diff driver. One fixture includes a binary file.
- A change-then-revert range reports empty.
- After a rebase where main touched other files only, the hash is unchanged. Where main touched one of the PR's files outside the change and its three context lines, the hash differs and the patch-id does not. Where main touched the context lines, both differ.
- The hash from a synthetic merge-commit checkout equals the hash from the PR head.
- The caller cannot narrow the range (the guide's `--target-branch HEAD~1` test).

### Step 3: plan-gate library, digests and spec lint

- Add `scripts/lib/plan-gate.cjs`: frontmatter and section parser, `stageDigest()`, lint rules and record validation. `lint-plan.mjs` is a thin CLI over it. Exit 0 on pass, 1 on findings in the form `path:line: rule-id: message`, 2 on usage or unreadable files.
- Spec stage: reuse the stub marker from `scripts/scaffold-spec.mjs`, inlined so the commit hook's runtime needs no extra file. Add the check `stubFiles()` lacks, that every required `spec/00..10` file exists. Define a "not applicable" marker for the conditional files 05, 08 and 09.
- Keep the `AC-n.m` rule at warn for oc- projects until the spec template writes those blocks (see Open questions).
- Digests: the three stage manifests from the guide, with the five mutable sections stripped. Limit stripped sections to dated list items so scope cannot hide in a Decision Log. The frontmatter keys `status`, `updated`, `closed`, `mrs` and `superseded_by` are outside the digest; every other key is inside.

Done when:

- A leftover stub exits 1, a missing required spec file exits 1, and a file marked not applicable passes.
- Editing Slice State, Progress, Surprises and Discoveries, Decision Log or Outcomes keeps the digest. So does a status change from proposed to active.
- Editing scope, an acceptance block, the punch list, a proof or a rollback changes it.
- Prose added under a stripped heading that is not a dated list item fails lint.

### Step 4: review runner

- Reuse the process-group kill from `scripts/lib/execution-kits/role-runner.mjs`. Using the whole runner needs raw-bytes stdin, output streamed to a file past its 1 MiB cap, a cap above 900 seconds, and `max_attempts` pinned to 1. If that changes more than it keeps, copy only the group kill.
- Before hand-rolling, evaluate `codex exec review` and `openai/codex-action` for CI install and key handling, and record the decision in this step's PR. Keep the runner for family refusal, verdict parsing and receipts.
- Run every route in a disposable detached checkout of the reviewed head, with instruction and agent-config paths (`AGENTS.md`, `CLAUDE.md`, `.claude/`, `.codex/`, plugin hook files) replaced by the base branch's copies or removed. The reviewer sees the changed code in place and gets the diff as a file, and nothing the PR wrote can steer it. Plan reviews mirror the stage files into the same kind of tree.
- Codex route: ticket on stdin, never argv. Always pass `--sandbox read-only`, `--ignore-user-config`, `--ephemeral` and `--ignore-rules`. Take a binary path option and record the CLI version in the receipt.
- Claude route: `claude --bare -p` reading stdin with `--output-format json`, tools limited to read-only ones rather than relying on plan mode, and `ANTHROPIC_*` variables other than the key removed from the child environment. `--bare` needs the Anthropic key.
- `reviewer_model` in the receipt comes from the route's telemetry, never from argv. A served model that differs from the requested one, or that cannot be read, is a failure.
- Family matcher: normalise dot and hyphen spellings; an unknown slug is refused.
- Inline the repo's instruction file in the ticket. This repo has no `AGENTS.md`, and Codex does not read `CLAUDE.md`.
- No fallback model. Both verdict formats from the guide (`bare` and `verdict`).
- Keep tests in few files with millisecond timeouts and no network. The live runs stay out of `npm test`.

Done when, with stub CLIs for each route:

- Exit 2: same family including an alias collision, an unknown slug, a non-git workdir.
- Exit 3: the worktree's status or refs changed during the run.
- Exit 4: missing verdict, denied tool, non-zero CLI exit, served model differs from requested, or the text "model rerouted" on stdout or stderr.
- A timeout kills the process group and confirms it exited.
- The always-on flags are on argv, and a ticket larger than the argv limit goes through.
- The receipt carries the guide's nine fields plus the CLI version.
- Then one live Codex run on the laptop, with its cost stated first. The reroute and served-model parsers are frozen only after this run. The Claude live run follows when its key exists.

### Step 5: local code review, report-only

- `gate-final.mjs` in three phases: plan, review, record. It refuses a dirty tree and an empty change, always passes `--repo` to the candidate lookup, and writes INCOMPLETE before dispatching.
- `advise.mjs reviewer` builds the ticket: the canonical diff as a file, its hash, the contract and acceptance results from the `acceptance.checks` handoff, and exact check outputs. The reviewer checks correctness and structural quality, names the evidence class reached, and returns the findings schema `/oc-audit diff --read-only` already defines.
- Verdict mapping: GO is PASS; CHANGES and NO-GO are FAIL; unverified is INCOMPLETE.
- One retry on a crash, rejected tool or exit 4, then stop as unverified.
- Write receipts and findings under `.checkpoints/reviews/`, tracked and outside candidate identity. This also settles the guide's warning about `audit/findings-<sha>.json`, which is neither ignored nor under `.checkpoints/` today.
- Record minutes, tokens and the patch-id per review. The laptop's ChatGPT login spends plan quota, not API dollars, so this phase prices a review before any paid CI run.

Done when:

- A dirty tree and an empty change are refused.
- Killing the reviewer mid-run leaves INCOMPLETE, never an earlier PASS.
- A second failure after the one retry records unverified.
- Ten real PRs have a recorded verdict, duration and token count. Already-merged PRs may be replayed.

### Step 6: signer workflow and one live signed review

A `workflow_dispatch` workflow runs with secrets only once it is on main, so this step merges before it can be proven.

- `.github/workflows/cross-model-review.yml` with the `review`, `sign` and `waiver` jobs from the design. Each job has a timeout and a pinned CLI install.
- Trust file `.opchain/review-trust.json` with every mode off. Public keys as JWK, the form `scripts/gen-did.mjs` already mints.
- Verification reuses the Ed25519 verify lines and canonical JSON from `scripts/runtime/core.mjs:118-137` and lives inside the vendored reader file. The signing half is new.
- An entry for the new workflow in `scripts/release-sequence.mjs`, which `tests/release-sequence.test.js` checks, and the workflow count in `CLAUDE.md`.
- Signed payload, over canonical JSON: repository, policy, kind (review or waiver), `projected_diff_sha256`, patch-id, `merge_base_sha`, `reviewed_head_sha`, author family and its source, reviewer family, reviewer model, route, evidence class, verdict, attempt, earlier verdicts, gate paths touched, dispatching actor, run id, key id and signing time.
- The artifact has an explicit retention period.

Done when:

- Sign and verify round-trip in tests. A changed payload byte, an unknown key and a waiver signed with the review key all fail.
- A dispatch with `--ref <pr-branch>` fails the environment rule before any step runs (one free manual probe).
- A waiver dispatch that the owner has not approved yields no signature.
- A push to the PR branch, or an advance of main, during the review does not change what gets signed.
- The signer can read a fork PR's head as data (one free probe).
- One paid dispatch on a real PR, cost stated first, produces a signed verdict as a run artifact. Record how the read-only sandbox behaved on the runner.

### Step 7: reader and deploy check, then the verifier workflow, in report mode

A `pull_request_target` workflow runs only from main's copy, so this step lands as two PRs. The first holds the reader, a standalone entry that runs only this check, the binder verb, the deploy walk and every reader-level test. The second holds the workflow, merged in report mode and followed by recorded live probes.

- `.github/workflows/cross-model-verify.yml` on `pull_request_target`: no secrets, checks out main, reads the PR head as data, and runs the reader from main's copy. It has no Dependabot condition, and it is the only place this check runs; `ci.yml` is unchanged.
- Reader function in `release-evidence.mjs` with its own check id, keyed on the change hash. It passes when the signature is valid under a base-trusted key, the hash equals the recomputed hash, the verdict is PASS, the reviewer model is on the allowed list, the reviewer family differs from every author family, and the attempt rule holds.
- Trust file read with `git show <base>:.opchain/review-trust.json`. "Base has no trust file" is off. "Base ref cannot be resolved" is a failure.
- Binder verb that takes a run id, fetches the artifact, verifies it and writes it under `.checkpoints/reviews/signed/<change-hash>/`. It refuses unsigned input and never overwrites a file under another hash.
- Deploy: the range walk from the design, called through the existing line at `scripts/deploy.mjs:603` with no new flag, so the pinned call string holds. The floor is the later of the last deployed SHA and the commit that set the deploy mode.
- A ledger entry and workflow count for the new workflow, as in step 6. The next security posture run reassesses the `pull_request_target` workflow.
- Last, a PR that sets the PR and deploy modes to `report`.

Done when, with each failing case asserted twice (non-zero exit under `require`, zero exit with a REPORT line under `report`):

- A hand-written PASS fails at PR stage and at deploy stage.
- A verdict signed by an unknown key fails. A verdict for a different change hash fails. A signed FAIL and a signed INCOMPLETE fail.
- A same-family verdict fails. A mixed-trailer or no-trailer range with one reviewer fails, and so does a range of one Claude-trailered commit and one untrailered commit with only a Codex verdict. An unknown-author range passes only with both family verdicts present. A reviewer model off the allowed list fails.
- A PASS after three non-PASS reviews on the PR fails without a waiver, even when the hash changed in between.
- A change that touches a gate path fails without a waiver, whatever the payload says.
- A PR that edits its own copy of the reader to skip the check still fails the verifier workflow. A PR that targets another branch gets the same answer as one that targets main.
- One free probe: a PR adds a `pull_request` workflow with a job named exactly like the verifier job, exiting 0, while the verifier fails. Record whether the merge box unblocks. If it does, the required check needs a dedicated app to post it.
- A Dependabot-authored PR and a fork PR with no signed verdict fail, and pass once a verdict or approved waiver is committed to the branch.
- A waiver replayed on a different change hash fails.
- A checkpoint-only PR passes as nothing to review.
- After a squash merge, and after a two-commit rebase or fast-forward landing, the deploy walk finds the verdict. An unreviewed commit under a reviewed tip fails deploy and is named, with the remedy: dispatch a review of that commit, or a waiver.
- An off-main staging preview passes with the PR's verdict. A floor that is not an ancestor of HEAD fails.
- Two PRs from the same branch name both pass the deploy walk.
- A malformed trust file, an unknown mode, and `require` with no keys each fail.
- The fetch verb reports a missing or expired artifact with the remedy to re-dispatch.
- The reader runs from a vendored runtime with no `node_modules`.
- With the mode off, reader output is identical to today's and the pinned tests are unchanged.

### Step 8: v2 templates and the roadmap and contract lint stages

- Add the plan template from the guide's Section 5 and a contract template with a Proof line and a required Touches list, both in `skills/oc-app-architect/references/` so they ship by zip, update, plugin and mirror. There is no root `templates/` directory.
- Roadmap rules: v2 frontmatter, six statuses, `superseded_by`, future `review_by` and `first_live_check` on proposed plans, concrete rollbacks, at most three open questions with defaults, the prior-art rule from its date. Each sprint check maps to a real `AC-n.m` block, at warn for oc- projects like the spec-stage rule.
- Contract rules: a fail-first test named in Proof, or the strict documentation-only contradiction proof.
- A file with no `schema: opchain-plan/v2` or `opchain-contract/v2` line is linted against the native format only. Whether it may govern a build is the plan gate's decision, not the linter's.
- Move the template's trailing sections above `## Sprints`, or prove the ow-build parser (`scripts/ow-build-acceptance.mjs:879`) still attributes acceptance ids correctly.
- The skill's inline templates (`SKILL.md:387-408`, `:463-479`) and `references/phase-planning.md`, whose task-level `Depends on:` means something else, change at step 11.

Done when:

- Every tracked plan and contract in this repo passes unchanged.
- A v2 plan without `superseded_by` on a superseded status fails, and one failing fixture exists per roadmap rule.
- A v2 contract with neither a fail-first proof nor a valid documentation-only proof fails; a valid documentation-only contract passes.
- A plan filled in from the reference template passes.
- The ow-build acceptance checks still pass.

### Step 9: plan gate in shadow

- `check-plan-gate.mjs run --stage <s>`: lint to exit 0, compute the digest, write INCOMPLETE, dispatch the critic with the six questions in `bare` format, then record. It is the only writer of `.checkpoints/plan-gate/` records. One retry on a crash or exit 4, then unverified.
- The critic sees the stage files, the user outcome, the instruction file and relevant source. It never sees the drafting transcript. Every finding carries a `path:line` citation, and the script checks each citation resolves before counting the blocker.
- Round log per record: round, stage, sprint, digest, verdict, blocker keys, reviewer model, receipt. Two breakers and a cap of five rounds, as in the guide.
- `decide()` in the commit verifier (`scripts/verify-candidate.mjs`) and in the verifier workflow. Add `plan-gate.cjs` to `RUNTIME_SOURCES`, `VENDORED_FILES` and the plugin `RUNTIME` list in this PR, loaded lazily.
- In shadow the call runs outside the required-checks loop, appends would-refuse lines to a file under the shared git directory, and never changes the exit code. The go/no-go reads the count and the false-refuse rate from that file.
- `check-plan-gate adopt` writes the legacy list from what exists today, and this step creates `.opchain/plan-gate.json` with mode `shadow`. No file means off.
- In CI the shadow result is a REPORT line in the job summary, since a runner has no shared git directory.
- Pilot: one real plan and contract in v2 form, off the legacy list, go through lint and a live critic by hand, cost stated first. No skill writes v2 files before step 11, so without the pilot the shadow log stays empty.
- Last action: refresh the shared commit-gate runtime in this clone.
- Stage rules: the full-spec case needs GOs for spec, roadmap and each active contract. Quick-start with no `spec/` needs roadmap and contract. The existing-spec entry pins the reverse-engineered spec by digest on the legacy list. In parallel builds each lane writes only its own contract record.
- The critic follows the same-session Evaluator's contract review and does not replace the user's approval gates.

Done when, against a stubbed reviewer, with each refusal asserted in shadow (logged, exit unchanged) and with the mode set to `require` in the test config (non-zero exit in the commit verifier and in CI):

- A build-path change on a governed branch with no GO, or with a GO for an older digest, is refused.
- A tampered `contract.md` and a missing punch list are refused. A Slice State edit is not.
- A record whose reviewer family equals the author family, or whose receipt is missing, is refused.
- A plan or contract under a plan root that is neither v2 nor on the legacy list is refused.
- Planning-only and record-only commits pass.
- Quick-start with no `spec/` needs only the roadmap and contract GOs. A resumed `/oc-build` is checked the same way as a fresh one.
- Two rounds of new blocker classes stop the prose review and ask for a live probe. The same blocker twice, or round five, escalates to the owner.
- A legacy plan on the list never governs and is never linted with v2 rules.
- A lane's contract record passes without the Master checkpoint changing.
- Changing a governing contract's status to parked, or moving it out of a plan root, in a range that touches build paths is refused.
- The pilot has a recorded verdict with minutes and tokens per round.

### Step 10: go/no-go and switch to blocking

- Code gate: after about ten PRs in report mode, a written go/no-go on agreement with the owner's own read, duration, cost, false blocks, and how many re-reviews same-file rebases forced. It also decides whether a patch-id match is accepted.
- Precondition for `require`: the Claude route is live, because unknown-author ranges need both families.
- One-line trust-file PRs set the PR mode to `require`, then the deploy mode. The owner adds the verifier job to the ruleset.
- Plan gate: it stays in shadow until the log holds a set number of governed commits with no wrong refusal (the owner picks the number). Then a config PR sets its mode to `require`. Refresh the shared commit-gate runtime once per clone first.
- The PR that sets the deploy mode touches a gate path, so it needs a waiver.
- The PRs that build the gates are not gated by them. The owner reads those diffs.

Done when:

- A real PR with no signed verdict cannot merge, and the ruleset shows the verifier job as required.
- A real build-path commit with a stale digest is refused at commit and in CI.
- A deploy from a main that holds an unreviewed commit is refused by `npm run deploy:staging`.

### Step 11: skill text, packaging, release and consumer rollout

- Skill text, as documentation of the gates:
  - oc-app-architect: gates, inline templates, quick-start, lanes, with the tool-named spawn form at `SKILL.md:508-512`.
  - oc-git-ops: Pre-PR Gate, `/oc-git-sync`, `/oc-merge`, PR template.
  - oc-deploy-ops: Pre-Deploy Audit Gate.
  - oc-code-auditor: bind through the binder, and route the Verifier through `advise.mjs reviewer`.
  - `skills/orchestrator.md`: one enforcement-map row per gate.
  - Each new instruction is conditional on the script existing under the plugin root. On a skills-only install the skill says the gate is unavailable and proceeds ungated.
- Packaging: add each standalone script to the lists that carry it, run both sync commands, and add a test that runs each gate from a vendored runtime.
- Consumer template: the signer and verifier workflows and the reader check, with consumers supplying their own keys and environments. The installer writes three workflow files, with the pinned assertions in `tests/install-git-drivers.test.js` updated.
- Precheck per consumer through the API: a ruleset, and environments with secrets and required reviewers. GitHub limits those by plan for private repositories. Where either is missing, that repo's code gate stays in report mode and the waiver job is not installed.
- Release per `docs/governance/RELEASING.md`: version stamps, changelog, tag, mirror, site copy. The line "specified, not yet wired" in `site/src/components/EnforcementMap.astro:71` is stale once step 10 has switched the plan gate to `require` in this repo.
- Per consumer: plugin update, `/oc-enroll --ci --force`, merge, trust file, legacy list, a ruleset that requires the verifier job, then their own go/no-go.

Done when:

- A fresh consumer fixture enrolled with `--ci --force` runs both gates from its vendored runtime with no `node_modules`.
- A new test extracts every script path cited in skill text and finds each one in the shipped plugin.
- The release tag check passes and the mirror shows the same version.

## Waves

- **Wave 1:** steps 1 and 2 in one lane (both edit `release-evidence.mjs`), step 3, and step 4. Three builders at most. They queue on the shared commit-gate lock, so land the PRs one at a time. Close or land Dependabot PRs #694 and #696 first; both change the bundled `package.json`.
- **Wave 2:** steps 5 and 8 side by side, then 6, then 7.
- **Wave 3:** step 9.
- **Wave 4:** steps 10 and 11.

**Why the code gate still comes first.** It plugs into chokepoints that already hold. The plan gate needs new enforcement surface and new templates before it can run.

**Costs to expect**

- One paid review per PR, 5 to 25 minutes by the guide's figure, two for ranges with unknown authors. About a third of ranges would be unknown today, until trailers are consistent. A rebase that touches the PR's files needs another review.
- Each landed verdict is one more push, so one more CI cycle per PR.
- Plan critic: up to five rounds per stage, at the same 5 to 25 minutes a round, for each sprint contract.
- Merging changes under `scripts/lib/` counts as deploy-relevant drift, so the Deploy lag monitor opens an issue until the next deploy.

## Left for later

Each is named so it is not lost. None is needed to close the four spots.

| Item | Why it waits |
|---|---|
| Devin route and its disposable worktree | Devin is not installed and two of its flags could not be confirmed |
| Advisor and adversary consults | The gates need only the reviewer role |
| `--stop-state`, `--graph`, Slice State mirrored into the checkpoint | Planning aids, not gates |
| Resolving plans across worktrees against `origin/main` | Same |
| Second-patch rule and structural self-audit at commit time | Neither exists today; the reviewer ticket does not take self-audit notes until they do |
| Native code audit as a PR check | Deliberate: it stays deploy-only |
| Reviewing every PR with both families | Doubles cost; unknown-author ranges already get both |
| Matching `candidate_identity` and merge base as the guide does | Deliberate: the verdict binds to the change hash so strict up-to-date does not force a review per rebase; both values are recorded |
| A deploy-stage check in consumer repos | Their deploy template has no evidence call to extend |
| Signing plan-gate records, and an in-session Edit hook | Hardening; the hook would change the owner's block-once ruling |

## Open questions

Decide before step 6:

- **How is a code review triggered?** Default: dispatched once when the PR is ready. Alternative: on every push, or local unsigned review only for now.
- **Who approves a waiver?** Default: the owner, through a required-reviewer environment.
- **What happens when the author's family is unknown?** Default: both families review. Alternative: a required trailer, with an unknown author failing closed.
- **What do fork and Dependabot PRs get?** Default: they fail the verifier until the owner commits a verdict or approved waiver to the branch; Dependabot bumps keep being consolidated into one reviewed PR.

Decide before step 9:

- **Does the plan gate cover only branches with a v2 contract, or every build-path commit?** Default: only branches with a v2 contract.
- **Where does the plan gate refuse?** Default: commit verifier and CI, no in-session hook. Alternatives: add a block-once Edit hook, or a hard deny.
- **Who writes the `AC-n.m` blocks for oc- projects?** Default: nobody yet; the rule stays at warn in this release. Alternative: add the spec template and oc-qa-ops text to step 11 and move the rule to fail.

Decide before step 11:

- **Which release carries this?** Changes to bundled files from steps 1 to 9 ride whatever is cut next from main, switched off. Default: the gates are announced and switched on in their own minor after 2.2, which is reserved.
- **Should PRs also require the native code audit, as the guide has it?** Default: no.

## Rubric and scores

Three judges scored each version independently on the same rubric: one reading as the guide's author, one as the maintainer who has to build it, one as an adversary looking for bypasses. Scores are 0 to 5; the table shows the median.

| Dimension | Weight | First draft | This plan | What moved it |
|---|---|---|---|---|
| Guide coverage | 20 | 3 | 4 | Dropped requirements are now built or deferred by name |
| Repo fit and accuracy | 15 | 3 | 4 | Steps name the real files, stores and lists |
| Enforcement integrity | 20 | 2 | 3.5 | Signed verdicts, a verifier the PR cannot edit, owner-approved waivers, refusals at commit and CI |
| Sequencing and dependencies | 10 | 2.5 | 3.5 | Owner setup first; templates land with their lint rules; workflows merge before they are proven |
| Acceptance tests | 10 | 3 | 4 | Thirteen of the guide's fifteen fail-closed tests carried; the other two go with deferred features |
| Rollout and operations | 15 | 2 | 3.5 | Report-only first, packaging lists, release step, consumer path, fork and Dependabot rule, costs |
| Reuse and scope discipline | 5 | 3 | 4 | Existing group kill, stub marker, verify code and findings schema reused |
| Decision readiness | 5 | 2.5 | 4 | Questions grouped by the step that needs them; owner-only actions listed |
| **Weighted total** | 100 | **about 51** | **about 75** | |

The first draft's judges ranged from 44.5 to 52.5; this plan's from 74.5 to 75.5. The score for this plan was taken before the last round of corrections (merge methods, per-commit author family, the storage path, the gate-paths list, the plan-gate pilot), so those fixes are not reflected in it.

Enforcement integrity stays below 4 because of the limits listed under "What the two gates do not prove". Most of them follow from a solo owner whose agents hold an admin token.

Kept from the first draft: the native audit staying deploy-only, the code gate before the plan gate, the keying fix first, vitest, Codex as the first route, and the deferrals.

## Sources

- Dan's guide, `opchain-hard-gated-reviews.md`, Nov 27
- `ainatx/opchain`, main at `aabf0d30`; ruleset and environments read through the GitHub API on Nov 27
- `docs/audits/2026-10-08-opchain-effectiveness-audit.md`
- `docs/plans/2026-10-24-jev-integration-plan.md` (shadow before live)

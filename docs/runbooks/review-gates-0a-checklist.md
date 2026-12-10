# Review gates: step 0a probe checklist

Source: `docs/plans/2026-11-27-review-gates-build-plan.md`, Step 0 → 0a (and its Done-when line).
Step 0a changes nothing in production and nothing in this repo. Everything happens on scratch repositories, a throwaway App and a throwaway macOS user.
Each line names who does it. **Owner** means the owner, in a browser, under their own user. **Session** means an agent session, run from the throwaway user where the line says so.

**Cost:** free apart from the route-qualification calls (one minimal call per route). The owner sees the price and approves those calls before they run.

**Stop rule:** if merge cannot be reserved to the App, or the pin, the positive control, a forging case, a freshness or crash case, or the store's writer limit fails, the stop rule's second condition fails and the build stops.

For every case, record:

- the check's issuer
- the check run id
- `mergeable_state`
- the outcome of a merge attempt
- the login `gh api user` returns

## 1. Setup (owner)

- [ ] Create a **public scratch repository** under the owner's user account. Copy this repo's tree into it so `ci.yml` and `lighthouse.yml` run every required check.
- [ ] Add `asfbay-bit` as a write collaborator. It stands in for the machine account.
- [ ] Add a `dependabot.yml` with one outdated dependency.
- [ ] Add CODEOWNERS. Section 3's no-bypass ruleset holds the approval and code-owner rules.
- [ ] Create a **public scratch store repository** with no collaborators. Give it a ruleset that blocks force pushes and deletion.
- [ ] Create a **throwaway GitHub App** with Checks, Contents and Pull requests write. Install it on those two repositories only.
- [ ] Create the `check` and `review` environments. Limit each to the selected branch `main`, with administrator bypass off (plan, Trust roots item 3), **before** storing any secret in them.
- [ ] Give `check` the App's id and private key.
- [ ] Give `review` a pilot OpenAI key and a pilot Anthropic key. Set a low provider-side cap on each.
- [ ] Make a second capped Anthropic key for local rounds.
- [ ] Create a **throwaway macOS user** for laptop review calls. It holds only that route's login and that key.
- [ ] Record that Grok is deferred (decided 2026-11-29): the Grok route is "not tried".

## 2. Route qualification (session; paid, priced first)

- [ ] **OpenAI CI route:** from a throwaway workflow on the scratch runner, make one tool-free API call for `gpt-6.2-astra` under the `review` key. Save the request, the API version and the whole response.
- [ ] **Anthropic CI route:** do the same for `claude-opus-5-5`.
- [ ] Mark each route **worth building** only if the response's model field, set by the provider, names that model or a dated snapshot of it. If the field only echoes the request, or is missing, the route stays `requested`.
- [ ] **Codex CLI** (ChatGPT login), from the throwaway user: save the pinned version's `--help`, the exact argv, the auth outcome, whether the login is served `gpt-6.2-astra` or refused, and the typed events.
- [ ] **Local Claude CLI:** save the same items.
- [ ] Record whether each CLI can confine its writes to one directory. If it cannot, the launch check is advisory.

## 3. Required check and positive control (session)

- [ ] Add the two scratch rulesets from the plan's Code gate item 4, before any merge probe:
  - **Update restriction:** restricts updates to `main`, with the App as its only bypass actor.
  - **No-bypass ruleset:** has no bypass actor. It requires `cross-model-review` with `integration_id` set to the App's ID, plus every check `ci.yml` and `lighthouse.yml` post, one approval, and code-owner review.
- [ ] Add a scratch workflow on the default branch that posts the check and runs the scratch serializer and `merge`. Put the fault points in this copy only.
- [ ] **Head A in progress:** the App's merge is refused.
- [ ] **Head A succeeds:** the App merges.
- [ ] **Second PR:** a push from A to B blocks it until the App posts on B.
- [ ] Repeat the control for a **fork PR**.
- [ ] Repeat the control for a **Dependabot PR**.
- [ ] Confirm LHCI's check lands on the scratch PR's head SHA.

## 4. Forging cases (each run while the App's check is absent or failed; each must stay blocked)

- [ ] (a) The PR adds a `pull_request` job with that check name that exits 0.
- [ ] (b) A workflow whose `GITHUB_TOKEN` has `checks: write` creates its own passing run. Record that it is issued by GitHub Actions.
- [ ] (c) That token tries to update the App's run by its id.
- [ ] (d) An `asfbay-bit` token posts a passing commit status with that name.
- [ ] (e) An `asfbay-bit` token tries to create a passing run, and tries to update the App's run.

## 5. App-only merge and the store

- [ ] The owner's merge is refused, `gh pr merge --auto` included.
- [ ] `asfbay-bit`'s merge is refused.
- [ ] An App merge is refused when it lacks the owner's approval.
- [ ] An App merge is refused when it lacks a passing `cross-model-review`.
- [ ] An App merge is refused while LHCI is pending, and again after LHCI has failed.
- [ ] **If merge cannot be reserved to the App, stop the build.**
- [ ] `asfbay-bit` cannot push, force-push or delete on the store.
- [ ] A PR workflow reads the App key as empty.
- [ ] Two App appends to different files from the same tip: the second is refused until a fresh read.
- [ ] An anonymous read returns the store's history.
- [ ] If any store line fails, probe the fallback (a branch here reserved to the App) the same way.
- [ ] Record the squash author, and whether the owner's `Signed-off-by` survives the squash. If it does not, `merge` copies the trailers into the squash body.

## 6. Freshness and crash cases

Each case is a `merge` dispatch as the App after the stub passed head A, with every other prerequisite green and no further review. Each must be refused.

- [ ] A later FAIL for the PR's key, while A's check stays green.
- [ ] The PR moves to B, B FAILs, and the PR returns to A.
- [ ] A second PR on A's SHA, once against main and once against another base.
- [ ] A governed subject's NO-GO is recorded from a branch, then the branch is deleted, with no courtesy re-post.
- [ ] A FAIL that `publish` holds while `merge` has the lock lands after `merge-end`.
- [ ] `merge` is cancelled with `gh run cancel` after `merge-begin`: no stale merge, and the next App job records the `merge-end` the facts show.
- [ ] `merge` is killed at the fault point after the merge call: same checks.
- [ ] `merge` is slowed past the lock timeout: same checks.
- [ ] `asfbay-bit` deletes or hides the App's failing check run and its workflow run: the store's decision still refuses.
- [ ] Record whether a later App success unblocks a head it failed. If not, a retried INCOMPLETE needs a new commit.
- [ ] Record how three dispatches in one `concurrency` group end. If one is cancelled, it is resent.

## 7. Environment secrets

- [ ] A scratch-branch workflow names the `review` key and the `check` App key, and prints the length it reads.
- [ ] Dispatched by `asfbay-bit` with `--ref <branch>`, the job is refused by the branch rule or reads empty.
- [ ] On a `pull_request` trigger, the job reads empty.
- [ ] Record whether `asfbay-bit` can write an environment secret. If it can, the limit under do-not-prove stands.

## Done when

Every box above is recorded with its fields, and each route is marked worth building or not. The stop rule's condition (2) holds or the build stops.

**Rollback:** revoke the pilot keys, then delete the throwaway App and the throwaway user.

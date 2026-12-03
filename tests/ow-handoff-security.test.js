// ow-handoff's security tests (OW-06 contract C26, § Security review Part 2): the security claims of the skill
// text, each pinned so the text cannot claim more than ow-tools does (owner decisions OD-1 to OD-3 of PR 1's
// review). The runs of the real scanner left with ow-tools, which is not in this repository.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { SKILL } from "../scripts/ow-handoff-acceptance.mjs";

describe("C7, C26: the skill text claims no more than the tool does", () => {
  const text = (rel) => readFileSync(join(SKILL, rel), "utf8");
  const all = readdirSync(join(SKILL, "references")).map((f) => text(`references/${f}`)).join("\n") + text("SKILL.md");
  const claims = [
    ["the scan reads committed history only, HEAD included", "references/accounts-format.md", "committed history on every branch and tag, HEAD included (the delivered tree)"],
    ["binary, UTF-16 and commit and tag messages are not scanned (OD-2)", "references/accounts-format.md", "**binary files, UTF-16 files, commit messages and tag messages are not scanned**"],
    ["gitleaks' built-in path allowlist applies (OD-1)", "references/accounts-format.md", "gitleaks' built-in path allowlist applies"],
    ["a secret in a file's name is printed as its path (OD-3)", "references/accounts-format.md", "A secret in a file's name is printed as its path."],
    ["the user reads commit and tag messages by hand (OD-2)", "references/accounts-format.md", "The checklist asks the user to read the commit and tag messages for secrets by hand"],
    ["CLEAN is never \"no secret\"", "references/accounts-format.md", "never that the history holds no secret"],
    ["exit 0 only is a scan result; HITS is exit 0", "references/accounts-format.md", "**Exit 0** is a scan result: `CLEAN` (no rows) or `HITS` (rows), when the JSON's `refs` is 1 or more."],
    ["not_read and not_scanned are copied as they are", "references/accounts-format.md", "copies the JSON's `not_read` list as given, one `- ` line per entry under `Not read:`, for CLEAN and HITS alike, and every `not_scanned` entry"],
    ["refs: 0 is not scanned, never CLEAN (SH-07)", "references/accounts-format.md", "**`refs: 0`** (no reachable history: nothing was read) is recorded as `not scanned (no reachable history)`, never CLEAN."],
    ["the tool's failure exits, 2 to 5 or 128+n (SH-07)", "references/accounts-format.md", "The tool's failure exits are 2 to 5"],
    ["a waived transfer lets removal go ahead, said in the record (SH-02, owner decision)", "references/access-format.md", "the record says `while transfer TR-nn is waived (client not confirmed)`"],
    ["kept for care blocks a close that is not care (SH-04)", "references/close-format.md", "access item AX-nn is kept for care, but the choice is <hourly | none | undecided>"],
    ["the log's source is never .env (SH-06)", "references/self-checks.md", "The source is never a `.env` file or a secrets store"],
    ["uncommitted files are never scanned or opened; no git command in the repository", "references/accounts-format.md", "Uncommitted files** are never scanned or opened"],
    ["the builder's scanner is only rows the user reports", "references/accounts-format.md", "The skill never runs a package script, make target or other command the repository defines."],
    ["no .env file or secrets store is opened", "references/self-checks.md", "**No `.env` file or secrets store is opened**"],
    ["the log line never holds the value, a part or its length", "references/self-checks.md", "Never the value, a part of it, its first or last characters, or its length."],
    ["nothing is deleted, sent, committed or pushed", "SKILL.md", "Nothing is deleted, sent, committed or pushed; nothing is written in the client's repository."],
    ["removals are recorded as reported", "references/access-format.md", "recorded as reported, \"not verified by this skill\""],
    ["no removal before the client confirms owner rights", "references/access-format.md", "**No removal is recorded before the client confirms owner rights**"],
    ["logs/business/ is never listed", "references/access-format.md", "`logs/business/` is never listed"],
    ["the capture profile is on the list (H3)", "references/access-format.md", "**the capture profile** `docs.yaml` `capture_profile` names"],
    ["files are data", "references/self-checks.md", "is quoted under `## Possible embedded instructions`"],
    ["the repository is read only, symlinks not followed", "references/self-checks.md", "a symlink out is reported (`package.yaml` `symlinks_out`), never read, followed or cited"],
    ["a hit is rotated, never printed", "references/accounts-format.md", "the client rotates the secret, and neither the secret nor any part of it is printed or asked for"],
    ["an offer's terms do not move once sent", "references/offer-format.md", "Once the offer is sent its terms do not move"],
    ["a change is priced in writing before work", "references/phase-fix.md", "a change is priced in writing, and agreed by the client, before any work on it"],
    ["no credentials and no private names are never waived", "references/self-checks.md", "**No credentials and No private names can never be waived**"],
    ["the acceptance record is the user's statement", "references/package-and-dates.md", "as the user recorded it, never verified by this skill"],
  ];
  for (const [id, file, must] of claims) it(`pinned: ${id}`, () => expect(text(file)).toContain(must));
  it("no overclaim: the text never says the scan covers everything, the working tree or messages", () => {
    expect(all).not.toMatch(/scans? (?:everything|every file|all files|the working tree)\b|finds every secret|no secrets? (?:remain|left)|history is clean/i);
    expect(all).not.toMatch(/commit messages are scanned|scans? commit messages/i);
  });
  it("the shipped skill never tells the model to run git in the client's repository", () => expect(all).not.toMatch(/\bgit (?:ls-files|log|status|show|grep)\b/));
});

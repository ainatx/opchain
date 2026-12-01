import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const ROOT = resolve(import.meta.dirname, "..");
const { parseEnvelope, isShellTool, isKnownTool, CLAUDE_TO_GROK } = require(join(ROOT, "plugins/opchain/hooks/lib/envelope.cjs"));

// Claude Code's PreToolUse envelope (snake_case) and Grok Build's for the same
// `matcher: "Bash"` (camelCase; the tool is named `run_terminal_command`; no
// transcriptPath). Shapes from xai-org/grok-build docs/user-guide/10-hooks.md.
const claude = {
  session_id: "s1",
  transcript_path: "/t/s1.jsonl",
  cwd: "/repo",
  permission_mode: "default",
  hook_event_name: "PreToolUse",
  tool_name: "Bash",
  tool_input: { command: "git commit -m x" },
};
const grok = {
  hookEventName: "pre_tool_use",
  hook_event_name: "PreToolUse",
  sessionId: "g1",
  cwd: "/repo",
  workspaceRoot: "/repo",
  permissionMode: "default",
  toolName: "run_terminal_command",
  toolInput: { command: "git commit -m x" },
  timestamp: "2026-11-30T00:00:00Z",
};

describe("hook envelope", () => {
  it("reads Claude Code's snake_case envelope", () => {
    const e = parseEnvelope(JSON.stringify(claude));
    expect(e).toMatchObject({ ok: true, runtime: "claude", hookEventName: "PreToolUse", toolName: "Bash", isShell: true, toolKnown: true, command: "git commit -m x", sessionId: "s1", transcriptPath: "/t/s1.jsonl", cwd: "/repo", permissionMode: "default" });
  });

  it("reads Grok Build's camelCase envelope as the same shell call", () => {
    const e = parseEnvelope(JSON.stringify(grok));
    expect(e).toMatchObject({ ok: true, runtime: "grok", hookEventName: "PreToolUse", toolName: "run_terminal_command", isShell: true, toolKnown: true, command: "git commit -m x", sessionId: "g1", transcriptPath: null, cwd: "/repo", permissionMode: "default" });
  });

  it("reads the snake_case alias shape carrying Grok's tool name", () => {
    const e = parseEnvelope(JSON.stringify({ session_id: "g2", tool_name: "run_terminal_command", tool_input: { command: "ls" } }));
    expect(e).toMatchObject({ ok: true, runtime: "grok", isShell: true, command: "ls", sessionId: "g2" });
  });

  it("derives the PascalCase event name from Grok's snake value when the alias is absent", () => {
    expect(parseEnvelope(JSON.stringify({ hookEventName: "user_prompt_submit", sessionId: "x" })).hookEventName).toBe("UserPromptSubmit");
    expect(parseEnvelope(JSON.stringify({ hookEventName: "stop", stopHookActive: true })).stopHookActive).toBe(true);
    expect(parseEnvelope(JSON.stringify({ hook_event_name: "Stop", stop_hook_active: true })).stopHookActive).toBe(true);
    expect(parseEnvelope(JSON.stringify({ hook_event_name: "Stop" })).stopHookActive).toBe(false);
  });

  it("knows a non-shell tool under either name and rejects a name neither runtime uses", () => {
    expect(parseEnvelope(JSON.stringify({ tool_name: "Read" }))).toMatchObject({ isShell: false, toolKnown: true, runtime: "claude" });
    expect(parseEnvelope(JSON.stringify({ toolName: "read_file" }))).toMatchObject({ isShell: false, toolKnown: true, runtime: "grok" });
    expect(parseEnvelope(JSON.stringify({ tool_name: "Frobnicate" }))).toMatchObject({ isShell: false, toolKnown: false, runtime: "claude" });
    expect(isShellTool("Bash")).toBe(true);
    expect(isShellTool("run_terminal_command")).toBe(true);
    expect(isShellTool("PowerShell")).toBe(false);
    expect(isKnownTool("spawn_subagent")).toBe(true);
    for (const [name, aliases] of Object.entries(CLAUDE_TO_GROK)) {
      expect(isKnownTool(name)).toBe(true);
      for (const alias of aliases) expect(isKnownTool(alias)).toBe(true);
    }
  });

  it("never throws, and reports what it could not read", () => {
    expect(parseEnvelope("")).toMatchObject({ ok: false, runtime: "unknown", error: "hook stdin was empty" });
    expect(parseEnvelope(undefined)).toMatchObject({ ok: false, runtime: "unknown" });
    expect(parseEnvelope("{ not json").error).toMatch(/not JSON/);
    expect(parseEnvelope("null").error).toMatch(/not a JSON object/);
    expect(parseEnvelope("[1]").error).toMatch(/not a JSON object/);
    expect(parseEnvelope('"Bash"').error).toMatch(/not a JSON object/);
    // an object that names no tool and no runtime parses, but identifies nothing
    expect(parseEnvelope("{}")).toMatchObject({ ok: true, runtime: "unknown", toolName: null, isShell: false, toolKnown: false, command: null });
  });

  it("returns null for a command that is not a string", () => {
    expect(parseEnvelope(JSON.stringify({ tool_name: "Bash", tool_input: { command: ["git", "commit"] } })).command).toBeNull();
    expect(parseEnvelope(JSON.stringify({ tool_name: "Bash", tool_input: "git commit" })).command).toBeNull();
    expect(parseEnvelope(JSON.stringify({ tool_name: "Bash" })).command).toBeNull();
    expect(parseEnvelope(JSON.stringify({ toolName: "run_terminal_command", toolInput: { command: "" } })).command).toBe("");
  });
});

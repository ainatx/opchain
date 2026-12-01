# opchain v2.1.2 — Hooks that read Grok Build

opchain v2.1.2 is a patch release with two fixes and no new capability. Grok
Build (xAI's coding agent) loads Claude-format plugins unchanged, maps a `Bash`
hook matcher to its own `run_terminal_command`, and writes the hook input in
camelCase. Every opchain hook read the snake_case keys alone, and the two
PreToolUse hooks returned on any tool not named `Bash`, so under Grok Build the
router redirect never fired and the legacy commit gate allowed every commit.
One shared envelope reader (`hooks/lib/envelope.cjs`) now serves both runtimes
and every hook reads through it; `hooks.json` is unchanged. The legacy commit
gate also fails closed on input it cannot read (empty or non-JSON stdin, an
unrecognised tool name, a shell call with no command string), and every gate
fixture runs under both envelopes. Also carried: checkpoint lock files no
longer reach git in consumer repositories (#685). The live commit boundary in
an enrolled repository is the Git pre-commit verifier, which runs under any
agent and was never open on Grok Build. What still does not reach the model on
Grok Build (session-start output, the route line) is 2.2 work. Back-compatible
with v2.1; no migration. Update the plugin with `/plugin marketplace update
opchain`. Full notes: https://opchain.dev/changelog#v2-1-2.

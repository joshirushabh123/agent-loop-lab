// PreToolUse hook. Exit code 2 blocks the tool call; stderr is shown to Claude.
let raw = '';
for await (const chunk of process.stdin) raw += chunk;
const { tool_input } = JSON.parse(raw);

const root = (process.env.CLAUDE_PROJECT_DIR ?? process.cwd()) + '/';
const rel = (tool_input?.file_path ?? '').replace(root, '');

if (/^(\.github\/|\.claude\/|CLAUDE\.md$)/.test(rel)) {
  console.error(`Blocked: ${rel} is protected. See "Hard rules" in CLAUDE.md.`);
  process.exit(2);
}
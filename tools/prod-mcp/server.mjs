// A tiny MCP server with one tool: run the production smoke checks.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SMOKE = fileURLToPath(new URL('../../scripts/smoke.mjs', import.meta.url));
const PROD_URL = process.env.PROD_URL;   // fixed by config, never chosen by the model

const server = new McpServer({ name: 'prod', version: '0.1.0' });

server.registerTool('run_smoke', {
  description: 'Run the production smoke checks against the live app and return the report ' +
               '(deployed commit plus a pass/fail table). Read-only. Takes 5–90s if the app is asleep.',
}, async () => {
  const report = await new Promise(resolve => {
    execFile('node', [SMOKE], { env: { ...process.env, PROD_URL }, timeout: 120_000 },
      (err, stdout, stderr) => resolve(stdout || stderr || String(err)));
  });
  return { content: [{ type: 'text', text: report }] };
});

await server.connect(new StdioServerTransport());
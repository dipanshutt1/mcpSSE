#!/usr/bin/env node
/**
 * UserDB MCP server (stdio transport).
 * Uses the shared server setup from server-core.js.
 *
 * Run: npm run userdb-mcp
 */
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { setupServer } from './server-core.js';

const server = setupServer();

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[userdb-mcp] Server running on stdio (connected to parent process)');
}

try {
  await main();
} catch (err) {
  console.error('[userdb-mcp] Error:', err);
  process.exit(1);
}

#!/usr/bin/env node
/**
 * UserDB MCP server (Streamable HTTP transport).
 * Uses the shared server setup from server-core.js.
 *
 * Run: npm run userdb-mcp:http
 * Then connect via HTTP POST to http://localhost:3001/mcp
 */
import { randomUUID } from 'node:crypto';
import express from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { setupServer } from './server-core.js';

const app = express();
const PORT = process.env.PORT || 5000;

const server = setupServer();

/**
 * POST /mcp — handle MCP requests (client-to-server + server streaming responses).
 */
app.post('/mcp', async (req, res) => {
  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
    });
    await server.connect(transport);
    await transport.handleRequest(req, res);
  } catch (err) {
    console.error('[/mcp POST]', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /mcp — resume an SSE stream (optional, for clients that need it).
 */
app.get('/mcp', async (req, res) => {
  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
    });
    await server.connect(transport);
    await transport.handleRequest(req, res);
  } catch (err) {
    console.error('[/mcp GET]', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET / — health check endpoint (always returns 200).
 */
app.get('/', (req, res) => {
  res.json({
    name: 'userdb-mcp',
    transport: 'Streamable HTTP',
    endpoint: '/mcp',
    status: 'ok',
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[userdb-mcp:http] Server running on http://0.0.0.0:${PORT}`);
  console.log(`[userdb-mcp:http] MCP endpoint: http://0.0.0.0:${PORT}/mcp`);
  console.log(`[userdb-mcp:http] Info: http://0.0.0.0:${PORT}/`);
});

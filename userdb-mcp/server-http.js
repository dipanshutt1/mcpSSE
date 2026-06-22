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
 * GET / — health check / info (set `USERDB_EXPOSE_INFO=1` to enable; off by default in production).
 */
app.get('/', (req, res) => {
  if (process.env.USERDB_EXPOSE_INFO !== '1') {
    return res.status(404).json({ error: 'Not found' });
  }
  res.json({
    name: 'userdb-mcp',
    transport: 'Streamable HTTP',
    endpoint: '/mcp',
    usage: {
      post: 'POST http://localhost:' + PORT + '/mcp (request + streaming response)',
      get: 'GET http://localhost:' + PORT + '/mcp (resume SSE stream)',
    },
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[userdb-mcp:http] Server running on http://0.0.0.0:${PORT}`);
  console.log(`[userdb-mcp:http] MCP endpoint: http://0.0.0.0:${PORT}/mcp`);
  console.log(`[userdb-mcp:http] Info: http://0.0.0.0:${PORT}/`);
});

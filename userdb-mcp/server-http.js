#!/usr/bin/env node
/**
 * UserDB MCP server (Streamable HTTP + legacy SSE transports).
 * Uses the shared server setup from server-core.js.
 *
 * Endpoints:
 *   POST /mcp        — Streamable HTTP (recommended, modern clients)
 *   GET  /mcp        — Streamable HTTP SSE stream resume
 *   GET  /sse        — Legacy SSE connection (Cursor "type: sse" connects here)
 *   POST /messages   — Legacy SSE message delivery
 *
 * Run: npm run userdb-mcp:http
 */
import { randomUUID } from 'node:crypto';
import express from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { setupServer } from './server-core.js';

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Session map for legacy SSE: sessionId → transport instance
const sseSessions = new Map();

/**
 * POST /mcp — Streamable HTTP (modern clients, e.g. Claude Desktop, custom integrations).
 * A new server instance per request keeps this stateless and Replit/Railway-friendly.
 */
app.post('/mcp', async (req, res) => {
  try {
    const server = setupServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
    });
    await server.connect(transport);
    await transport.handleRequest(req, res);
  } catch (err) {
    console.error('[/mcp POST]', err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});

/**
 * GET /mcp — Streamable HTTP SSE stream resume.
 */
app.get('/mcp', async (req, res) => {
  try {
    const server = setupServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
    });
    await server.connect(transport);
    await transport.handleRequest(req, res);
  } catch (err) {
    console.error('[/mcp GET]', err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});

/**
 * GET /sse — Legacy SSE transport.
 * Cursor uses this when mcp.json has "type": "sse".
 * Opens a persistent SSE stream; clients must POST messages to /messages?sessionId=...
 */
app.get('/sse', async (req, res) => {
  try {
    const transport = new SSEServerTransport('/messages', res);
    sseSessions.set(transport.sessionId, transport);

    transport.onclose = () => {
      sseSessions.delete(transport.sessionId);
      console.log(`[/sse] Session closed: ${transport.sessionId}`);
    };

    const server = setupServer();
    await server.connect(transport);
    await transport.start();

    console.log(`[/sse] Session opened: ${transport.sessionId}`);
  } catch (err) {
    console.error('[/sse]', err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});

/**
 * POST /messages — Legacy SSE message delivery.
 * Clients send JSON-RPC messages here with ?sessionId=... to route to the right SSE stream.
 */
app.post('/messages', async (req, res) => {
  const sessionId = req.query.sessionId;
  const transport = sseSessions.get(sessionId);

  if (!transport) {
    return res.status(404).json({ error: `Session not found: ${sessionId}` });
  }

  try {
    await transport.handlePostMessage(req, res);
  } catch (err) {
    console.error('[/messages]', err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});

/**
 * GET / — health check.
 */
app.get('/', (req, res) => {
  res.json({
    name: 'userdb-mcp',
    status: 'ok',
    endpoints: {
      streamableHttp: 'POST /mcp',
      sseConnect: 'GET /sse',
      sseMessages: 'POST /messages?sessionId=...',
    },
  });
});

app.listen(PORT, () => {
  console.log(`[userdb-mcp:http] Server running on http://localhost:${PORT}`);
  console.log(`[userdb-mcp:http] Streamable HTTP: POST http://localhost:${PORT}/mcp`);
  console.log(`[userdb-mcp:http] Legacy SSE:      GET  http://localhost:${PORT}/sse`);
});

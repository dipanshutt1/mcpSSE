# Quick Start: Testing Both Transports

## Setup

```bash
# Install dependencies (Express for HTTP server)
npm install
```

## 1. stdio Server (process-based)

### Start the server
```bash
npm run userdb-mcp
```

**Output:**
```
[userdb-mcp] Server running on stdio (connected to parent process)
```

### In another terminal, run the client
```bash
npm run userdb-client
```

This spawns the stdio server as a child process and calls tools like `userdb_get_user`, `userdb_search_users`, etc.

---

## 2. Streamable HTTP Server (network-based)

### Start the server
```bash
npm run userdb-mcp:http
```

**Output:**
```
[userdb-mcp:http] Server running on http://localhost:3001
[userdb-mcp:http] MCP endpoint: http://localhost:3001/mcp
[userdb-mcp:http] Info: http://localhost:3001/
```

### Test with curl (initialize MCP)

```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2025-03-26",
      "capabilities": {},
      "clientInfo": { "name": "demo-client", "version": "1.0.0" }
    }
  }'
```

**Response (SSE stream):**
```
event: message
data: {"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{}},"serverInfo":{"name":"userdb","version":"1.0.0"}}}

event: message
data: ...
```

### Test a tool (list users)

After initialization, send a `tools/call` request:

```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "userdb_search_users",
      "arguments": { "q": "deepanshu" }
    }
  }'
```

---

## 3. Run both simultaneously

Open 3 terminals:

```bash
# Terminal 1: HTTP server
npm run userdb-mcp:http

# Terminal 2: stdio server + client
npm run userdb-mcp
# (in the same terminal or another):
npm run userdb-client

# Terminal 3: curl tests against HTTP
curl -X POST http://localhost:3001/mcp ... (see above)
```

---

## File changes summary

### New files
- `userdb-mcp/server-core.js` — Shared server setup (all tools, resources, prompts)
- `userdb-mcp/server-http.js` — Streamable HTTP transport wrapper
- `userdb-mcp/TRANSPORT-DEMO.md` — This guide
- `QUICK-START.md` — You're reading it

### Updated files
- `userdb-mcp/server.js` — Now just stdio wrapper (was monolithic)
- `package.json` — Added `npm run userdb-mcp:http` script + Express dependency
- `userdb-mcp/README.md` — Transport comparison table + new instructions

### Architecture benefit
Both servers share **100% of the business logic** (`server-core.js`). To add a **third transport** (e.g., WebSocket):

```javascript
// server-ws.js
import { WebSocketServerTransport } from '@modelcontextprotocol/sdk/server/websocket.js';
import { setupServer } from './server-core.js';

const server = setupServer();
// Wrap with WebSocketServerTransport
```

No duplication, all tools/resources/prompts automatically available.

---

## Comparison: Demo perspective

| Demo angle | Show |
|-----------|------|
| **Local development** | `npm run userdb-mcp` + `npm run userdb-client` (simple, fast) |
| **Remote deployment** | `npm run userdb-mcp:http` + curl (scalable, cloud-ready) |
| **Code reuse** | Both use same `server-core.js` (clean architecture) |
| **MCP flexibility** | Swappable transports, shared logic (extensible) |

---

## Troubleshooting

### Port 3001 already in use
```bash
PORT=3002 npm run userdb-mcp:http
```

### No response from HTTP server
- Verify server is running: `curl http://localhost:3001/`
- Check firewall: `lsof -i :3001`
- Ensure `Content-Type: application/json` and `Accept: application/json, text/event-stream` headers

### stdio server won't start
- Verify `server-core.js` syntax: `node --check userdb-mcp/server-core.js`
- Check `data/users.json` and `data/skill-development-guide.md` exist

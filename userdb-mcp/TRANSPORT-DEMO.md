# UserDB MCP — Transport Mechanisms Demo

This demo showcases **two transport mechanisms** for MCP servers:

1. **stdio** — Local, process-based transport (original)
2. **Streamable HTTP** — Remote, network-based transport (new)

## Directory structure

```
userdb-mcp/
├── server-core.js         # Shared server logic (tools, resources, prompts)
├── server.js              # stdio transport wrapper
├── server-http.js         # Streamable HTTP transport wrapper
├── client.js              # Node.js client (uses stdio)
├── data/
│   ├── users.json
│   └── skill-development-guide.md
└── README.md
```

## Architecture

Both `server.js` and `server-http.js` import the same **`setupServer()`** from `server-core.js`, then wrap it with their respective transports:

```
┌─────────────────────────────────────────────────────────────────┐
│                       setupServer()                             │
│             (tools, resources, prompts, shared logic)           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐         ┌──────────────────────────┐    │
│  │  server.js       │         │   server-http.js         │    │
│  │  (stdio)         │         │   (Streamable HTTP)      │    │
│  ├──────────────────┤         ├──────────────────────────┤    │
│  │ StdioTransport   │         │ StreamableHTTPTransport  │    │
│  │                  │         │ + Express app            │    │
│  └──────────────────┘         └──────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Running both servers

### Terminal 1: stdio server

```bash
npm run userdb-mcp
```

**Output:**
```
[userdb-mcp] Server running on stdio (connected to parent process)
```

Then connect with Cursor or the Node client:
```bash
npm run userdb-client
```

### Terminal 2: HTTP server (separate)

```bash
npm run userdb-mcp:http
```

**Output:**
```
[userdb-mcp:http] Server running on http://localhost:3001
[userdb-mcp:http] MCP endpoint: http://localhost:3001/mcp
[userdb-mcp:http] Info: http://localhost:3001/
```

#### Connect via curl

```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"demo","version":"1.0.0"}}}'
```

#### Or use an MCP client library

```javascript
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const transport = new StreamableHTTPClientTransport({
  url: 'http://localhost:3001/mcp',
});
// Now use transport with an MCP client
```

## Key differences

| Aspect | stdio | HTTP |
|--------|-------|------|
| **Connection** | subprocess stdin/stdout | HTTP POST/GET + SSE |
| **Sessions** | 1:1 (host ↔ server) | Many (clients ↔ server) |
| **Network** | Local only | Across networks |
| **Authentication** | Implicit (parent process trust) | Needs explicit (tokens, TLS) |
| **Deployment** | IDE, CLI, embedded | Remote servers, cloud |
| **Complexity** | Low | Medium (Express, routing) |

## Why both?

- **stdio**: Simplest case, no external dependencies, single client
- **HTTP**: Demonstrates scalability, team collaboration, cloud readiness

For a **complete demo**, run both and show:
1. How the **same business logic** works with different transports
2. **Refactoring pattern**: split core logic into `server-core.js`
3. **MCP flexibility**: transports are pluggable

## Security notes

- **stdio**: Inherits security model of parent process (safe if parent is trusted).
- **HTTP**: 
  - Use HTTPS + authentication in production (Bearer tokens, OAuth).
  - Validate `Origin` header to prevent CSRF.
  - Set rate limits and input size caps.
  - See `server-core.js` for input validation (all tools use Zod schemas).

## Extending this demo

To add more transports (e.g., **WebSocket**, **gRPC**):

1. Keep `server-core.js` unchanged
2. Create `server-ws.js` or `server-grpc.js`
3. Import `setupServer()` and wrap with the new transport

This separation makes it easy to support multiple protocols without duplicating business logic.

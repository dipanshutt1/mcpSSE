# UserDB MCP (local)

This folder contains a **stdio MCP server** backed by `data/users.json`, plus a small **Node client** that spawns the server and calls tools. Any app or assistant integration should treat these MCP tools as the **only** supported way to read user records (do not duplicate the JSON into prompts or other APIs for “live” user lookups).

Reference material for learning suggestions lives in **`data/skill-development-guide.md`**, exposed as a fixed **resource** URI (see below). Use **prompts** to combine tool lookups with that document in one workflow.

## Tools

| Tool | Purpose |
|------|--------|
| `userdb_list_users` | List all users, optional filters: `competency`, `businessUnit`, `trackable` |
| `userdb_get_user` | One user by `newerID` **or** `username` (exactly one required) |
| `userdb_search_users` | Substring search on name-like fields and designation / business unit |
| `userdb_stats` | Aggregate counts and distinct competency / business unit values |

## Resources

| Name | URI | Purpose |
|------|-----|--------|
| `skill-development-guide` | `userdb://docs/skill-development-guide` | Markdown reference: mapping designation / competency / business unit to learning focus (read via MCP `resources/read`). |

## Prompts

| Prompt | Arguments | Purpose |
|--------|-----------|--------|
| `userdb-skill-learning-plan` | `newerID` (string) | Instructs the assistant to call **`userdb_get_user`**, read the **skill-development-guide** resource, then output a role-aligned skill and learning plan. |

## Transport mechanisms

UserDB supports **two MCP transports** so you can demonstrate different deployment patterns:

| Transport | Command | Use case | Connection | Data |
|-----------|---------|----------|-----------|------|
| **stdio** | `npm run userdb-mcp` | Local, embedded in host process (IDE, CLI) | stdin/stdout to parent | Text (JSON-RPC) |
| **Streamable HTTP** | `npm run userdb-mcp:http` | Remote, over network, multiple clients | HTTP POST/GET, SSE streaming | JSON-RPC 2.0 + server-sent events |

### Diagram
```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  stdio: Host spawns server.js as subprocess          │
│  ────────────────────────────────────────            │
│  [IDE / CLI client]  ←stdin/stdout→  [userdb server] │
│                                                         │
│  Streamable HTTP: Server listens on port 3001        │
│  ────────────────────────────────────────────        │
│  [HTTP client 1]  ─┐                                 │
│  [HTTP client 2]  ─┼──→ POST /mcp ← server (stateless) │
│  [HTTP client N]  ─┘                                 │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Comparison: when to use each

- **stdio**: 
  - ✅ Simple, no network overhead, single client
  - ✅ Secure by default (trusted parent process only)
  - ❌ Not suitable for remote or multi-client use

- **Streamable HTTP**:
  - ✅ Multi-client, remote, cloud-native
  - ✅ Scalable (stateless, works on serverless)
  - ✅ SSE streaming for long-running tasks
  - ❌ Requires authentication/TLS in production
  - ❌ Firewall/network considerations

### Development vs. Production
- **Local dev / demo**: Use stdio (simpler, no dependencies)
- **Team / cloud**: Use Streamable HTTP (portable, remotely accessible)

## Run locally

### stdio (current process)

```bash
npm run userdb-mcp
```

Runs the MCP server on stdio; attach it to Cursor or another host that spawns processes.

### Streamable HTTP (remote over network)

```bash
npm run userdb-mcp:http
```

Runs the MCP server on `http://localhost:3001/mcp`. Clients can connect via:
- **POST** `/mcp` — send request + receive streaming response (primary).
- **GET** `/mcp` — resume an existing SSE stream (fallback).
- **GET** `/` — info endpoint (health check + usage examples).

#### Example with curl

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
      "clientInfo": { "name": "demo", "version": "1.0.0" }
    }
  }'
```

## Cursor (MCP in settings)

Cursor reads MCP from **`mcp.json`**. Official docs: [Model Context Protocol](https://cursor.com/docs/mcp).

### Project (this repo)

This project includes **`.cursor/mcp.json`** so UserDB is available when you open the `demo` folder as the workspace root. It uses Cursor’s variable **`${workspaceFolder}`** so paths stay portable:

- `type`: `"stdio"` (required for CLI servers in Cursor)
- `command` / `args`: run `node` on `userdb-mcp/server.js`

Reload the window or restart Cursor if the server does not appear. Under **Cursor Settings → Features → Model Context Protocol** (or **Tools & MCP**), you should see a **userdb** server; enable it if it is toggled off.

### Global (all projects)

To use UserDB from any workspace, merge the same `userdb` entry into **`~/.cursor/mcp.json`**. Use an absolute path in `args` (or keep `${workspaceFolder}` only if that file lives inside a single project you always open the same way—usually globals use `${userHome}/...` or a fixed path).

After enabling, the model can call **`userdb_*`** tools for user data from this database.

## Dependencies

- `@modelcontextprotocol/sdk` — MCP server/client
- `zod` — tool input schemas (peer-style requirement of the SDK)

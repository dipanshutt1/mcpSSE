# demo

## UserDB MCP

Local Model Context Protocol server that exposes your sample user directory as **MCP tools** only (no separate HTTP API in this repo).

Cursor MCP for this repo is defined in [`.cursor/mcp.json`](.cursor/mcp.json) (server name **`userdb`**). See [`userdb-mcp/README.md`](userdb-mcp/README.md) for tools, global MCP notes, and commands:

- `npm run userdb-mcp` — stdio server (for MCP hosts)
- `npm run userdb-client` — demo client that spawns the server and calls tools


////mcpDemo123
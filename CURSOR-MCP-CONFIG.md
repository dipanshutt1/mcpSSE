# Cursor MCP Configuration — Both Local & Remote

Your `.cursor/mcp.json` now has **two MCP servers**:

## Configuration

```json
{
  "mcpServers": {
    "userdb": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/userdb-mcp/server.js"]
    },
    "userdb-remote": {
      "type": "sse",
      "url": "https://mcp-sse--deepanshu36.replit.app"
    }
  }
}
```

---

## Servers

### 1. **userdb** (Local - stdio)
- **Type:** stdio (process-based)
- **Command:** `node userdb-mcp/server.js`
- **Where:** Runs in your IDE
- **Use case:** Local development, fast, no network latency
- **Requires:** Running locally (`npm run userdb-mcp`)

### 2. **userdb-remote** (Replit - SSE)
- **Type:** sse (Server-Sent Events)
- **URL:** `https://mcp-sse--deepanshu36.replit.app`
- **Where:** Hosted on Replit, globally accessible
- **Use case:** Testing remote deployment, no local setup needed
- **Always available:** Works anytime (as long as Replit is up)

---

## Using both in Cursor

### Enable/disable servers

In Cursor:
1. Go **Settings** → **Tools & MCP** (or search "Model Context Protocol")
2. You'll see two servers:
   - **userdb** (stdio)
   - **userdb-remote** (sse)
3. Toggle each on/off as needed

### Which one to use?

| Scenario | Use | Why |
|----------|-----|-----|
| **Local dev** | `userdb` (stdio) | Fast, no network, full control |
| **Demo to teammate** | `userdb-remote` (SSE) | They don't need local setup |
| **Test Replit deployment** | `userdb-remote` (SSE) | Verify it works in prod |
| **Both enabled** | Both! | Cursor can switch between them |

### Prompt example (both available)

You can now ask Cursor:

**Using local:**
```
@userdb Get details of user 3320
→ Cursor uses stdio server (fast, local)
```

**Using remote:**
```
@userdb-remote Search for deepanshu
→ Cursor uses Replit SSE server (remote, always on)
```

---

## Testing the remote server

### From command line (without Cursor)

```bash
# Initialize MCP connection
curl -X POST https://mcp-sse--deepanshu36.replit.app \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2025-03-26",
      "capabilities": {},
      "clientInfo": { "name": "cursor", "version": "1.0.0" }
    }
  }'
```

**Response (SSE stream):**
```
event: message
data: {"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-03-26",...}}
```

### Tools available (both servers)

Both `userdb` and `userdb-remote` expose the same tools:
- `userdb_list_users` — list all users
- `userdb_get_user` — get one user by ID or username
- `userdb_search_users` — search users
- `userdb_stats` — aggregate stats
- **Prompts:** `learning-plan-2026`, `userdb-skill-learning-plan`
- **Resources:** skill-development-guide (userdb://docs/skill-development-guide)

---

## Switching between servers

**In a Cursor prompt:**

Instead of:
```
Get user details
```

Be specific:
```
@userdb Get user details  (uses local stdio)
OR
@userdb-remote Get user details  (uses Replit SSE)
```

---

## Troubleshooting

### `userdb` (stdio) not responding
- Make sure `npm run userdb-mcp` is running locally
- Check Cursor Settings → restart MCP server

### `userdb-remote` (SSE) not responding
- Check Replit is still running: `https://mcp-sse--deepanshu36.replit.app`
- Verify internet connection
- Check CORS headers (should be allowed for Cursor)

### Both listed but grayed out
- They're available but Cursor may not have refreshed
- Restart Cursor or reload the window

---

## Architecture summary

```
Cursor IDE
═════════════════════════════════════════════════════════
│                                                       │
│  ┌──────────────────────┬──────────────────────┐    │
│  │                      │                      │    │
│  ▼                      ▼                      │    │
│ userdb (stdio)   userdb-remote (sse)         │    │
│  │                │                           │    │
│  └─────┬──────────┴──┐                       │    │
│        │             │                       │    │
│        ▼             ▼                       │    │
│   Local process   HTTP + SSE                │    │
│   (npm run)       (https://replit.app)      │    │
│   Fast            Always-on                 │    │
│                                             │    │
└─────────────────────────────────────────────────────┘

Both servers, same tools, different transports
```

---

## Next steps

1. **Verify local works:**
   ```bash
   npm run userdb-mcp
   # Then test in Cursor with @userdb commands
   ```

2. **Verify remote works:**
   ```
   In Cursor, use @userdb-remote commands
   or test with curl (see above)
   ```

3. **Use both simultaneously:**
   - Keep local running for development
   - Use remote for testing/sharing
   - Cursor can access both!

---

## Replit server info

**Deployed:** `https://mcp-sse--deepanshu36.replit.app`

Same tools, resources, and prompts as your local server. Powered by Streamable HTTP + SSE.

**Keep it running:** 
- On Replit: Your project stays alive as long as it's deployed
- For production: Consider upgrading to a paid Replit tier or move to Railway

---

## Summary

✅ **Two servers, one config**
- Local (`stdio`): Fast development
- Remote (`sse`): Anytime access

✅ **Use both in Cursor**
- Enable in Settings
- Use `@userdb` or `@userdb-remote` in prompts

✅ **Same API**
- All tools work on both
- Same resources, prompts, data

Ready to use both! 🚀

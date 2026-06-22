# Deploy UserDB HTTP Server to Railway

This guide shows how to deploy **only the HTTP server** (`server-http.js`) to Railway while keeping `stdio` locally.

## Setup

### 1. Create a Railway account

Go to [railway.com](https://railway.app) and sign up with GitHub.

### 2. Update `package.json` for Railway

Railway needs a `start` script. Update `package.json`:

```json
{
  "scripts": {
    "start": "node userdb-mcp/server-http.js",
    "userdb-mcp": "node userdb-mcp/server.js",
    "userdb-mcp:http": "node userdb-mcp/server-http.js",
    "userdb-client": "node userdb-mcp/client.js"
  }
}
```

**Key point:** Railway looks for `npm start`. It will ignore `userdb-mcp` and `userdb-mcp:http` scripts.

### 3. Commit to Git

```bash
git add .
git commit -m "Add HTTP server for Railway deployment"
git push origin main  # or your branch
```

### 4. Deploy from Railway dashboard

**Option A: From GitHub (recommended)**

1. Go to **railway.app/dashboard**
2. Click **New Project**
3. Select **Deploy from GitHub repo**
4. Choose your `demo` repository
5. Railway auto-detects it's Node.js, installs dependencies, runs `npm start`
6. Wait for deployment (~1-2 min)

**Option B: From CLI**

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project in your demo folder
cd /Users/deepanshu/Documents/Projects/demo
railway init

# Deploy
railway up
```

## Configuration

### 1. Set the PORT variable

Railway assigns a random `PORT` via environment variable. The server already reads it:

```javascript
// server-http.js line ~11
const PORT = process.env.PORT || 3001;
```

✅ **Already configured!**

### 2. Generate a public domain

In Railway dashboard:
1. Click on the deployed service
2. Go **Settings → Networking**
3. Click **Generate Domain**
4. You'll get a URL like: `https://userdb-mcp.up.railway.app`

### 3. (Optional) Set environment variables

If you add secrets or config later, go **Settings → Variables**:

```
NODE_ENV=production
USERDB_EXPOSE_INFO=1  (set to 0 in production for security)
```

## Testing the deployed server

### From your local machine

```bash
# Replace with your Railway domain
curl -X POST https://userdb-mcp.up.railway.app/mcp \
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

**Response (SSE stream):**
```
event: message
data: {"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-03-26","capabilities":{"tools":{}},"serverInfo":{"name":"userdb","version":"1.0.0"}}}
```

### Test a tool call

```bash
curl -X POST https://userdb-mcp.up.railway.app/mcp \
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

## Local development (unchanged)

Your **stdio server** remains local. Run both simultaneously:

```bash
# Terminal 1: Local stdio server
npm run userdb-mcp

# Terminal 2: Connect local client
npm run userdb-client
```

The HTTP server on Railway **never touches** the stdio code; they're completely separate.

## Architecture after deployment

```
Local (your machine)            Cloud (Railway)
═════════════════════════════════════════════════
                                
  npm run userdb-mcp  ────────→ stdio only
  npm run userdb-client          (ignored)

                                npm start
                                ↓
                                server-http.js
                                ↓
                                https://userdb-mcp.up.railway.app/mcp
                                ↑
  curl / client ─────────────────┘
```

## Monitoring

In Railway dashboard:
- **Logs** tab — real-time server output
- **Metrics** tab — CPU, memory, request count
- **Deployments** tab — deployment history, rollback option

## Troubleshooting

### Deployment fails

1. Check logs in Railway dashboard → **Logs** tab
2. Verify `package.json` has `"start"` script
3. Ensure `server-http.js` binds to `0.0.0.0` and reads `process.env.PORT` ✅ (already done)

### 502 Bad Gateway

- Server may be crashing on startup
- Check Railway logs for errors
- Verify `data/users.json` and `data/skill-development-guide.md` are in the repo

### Curl times out

- Railway domain not generated yet (wait ~30 sec after deployment)
- Or try from another network (firewall issue)

## Security notes

For **production**, add:

1. **HTTPS** (Railway provides free HTTPS by default) ✅
2. **Authentication** (add Bearer token validation in `server-http.js`)
3. **Hide version info** — set `USERDB_EXPOSE_INFO=0` in Railway Variables
4. **Rate limiting** — use middleware like `express-rate-limit`

Example Bearer token validation:

```javascript
app.post('/mcp', (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token || token !== process.env.MCP_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});
```

Then in Railway Variables: `MCP_TOKEN=your-secret-token`

## Next: Share the endpoint

Your HTTP server is now live at:
```
https://userdb-mcp.up.railway.app/mcp
```

Share this URL with teammates to use your MCP server! They can:
- Call tools
- Read resources
- Use prompts
- All over HTTP without needing `stdio` or local setup

## Redeploy after changes

Push to Git, Railway auto-redeploys:
```bash
git commit -am "Update tools"
git push
# Railway detects push, rebuilds, redeploys (no manual steps)
```

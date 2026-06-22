# Railway Deployment — Quick Reference

## One-liner: Deploy UserDB HTTP to Railway

```bash
# 1. Ensure "start" script in package.json points to server-http.js ✅
# 2. Commit to GitHub
git add .
git commit -m "Prepare for Railway deployment"
git push

# 3. Go to railway.app → New Project → Deploy from GitHub
# 4. Select your demo repo → Railway auto-deploys
# 5. Get your URL: https://yourapp.up.railway.app
```

## After deployment

```bash
# Test it
curl -X POST https://yourapp.up.railway.app/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"demo","version":"1.0.0"}}}'
```

## Key points

| Aspect | Details |
|--------|---------|
| **What deploys** | `server-http.js` (via `npm start`) |
| **What stays local** | `server.js` (stdio) — not deployed |
| **Port** | Railway sets `$PORT` env var (auto-read in code) |
| **Domain** | Auto-generated: `https://userdb-mcp.up.railway.app` |
| **Files needed** | `package.json`, `userdb-mcp/`, `node_modules/` (ignored, Railway installs) |
| **Redeploy** | Push to GitHub → Railway auto-redeploys |
| **Security** | HTTPS by default ✅; add Bearer token in Variables for prod |

## File structure after deployment

```
demo/                         ← Your git repo
├── package.json              ← "start" script → server-http.js
├── node_modules/             ← NOT committed (Railway installs)
├── userdb-mcp/
│   ├── server.js             ← stdio (NOT deployed)
│   ├── server-http.js        ← HTTP (DEPLOYED)
│   ├── server-core.js        ← shared (DEPLOYED)
│   ├── data/
│   │   ├── users.json        ← DEPLOYED
│   │   └── skill-development-guide.md
│   └── ...
└── .gitignore                ← Excludes node_modules, .env, etc.
```

## Local testing (before deploying)

```bash
# Terminal 1: Test locally first
npm run userdb-mcp:http       # Runs on http://localhost:3001/mcp

# Terminal 2: Curl test
curl -X POST http://localhost:3001/mcp ...
```

Then deploy to Railway.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Deployment fails | Check Railway logs → Logs tab |
| 502 error | Server crash; verify `data/` files exist in repo |
| Slow to respond | Server may be cold-starting; wait 30s |
| Want custom domain | Railway Settings → Networking → Custom domain |

## Links

- Railway dashboard: https://railway.app/dashboard
- Docs: https://docs.railway.com/guides/express
- Your deployed app: https://userdb-mcp.up.railway.app (after deploy)

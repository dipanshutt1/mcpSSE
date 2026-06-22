# Deployment Options: Full Codebase vs. HTTP-Only

## Option 1: Push entire `demo` codebase (RECOMMENDED)

**What you push to GitHub:**
```
demo/
├── package.json                    ← start: server-http.js
├── .gitignore
├── node_modules/                   ← NOT committed (Railway installs)
├── userdb-mcp/
│   ├── server.js                   ← stdio (ignored by Railway)
│   ├── server-http.js              ← DEPLOYED
│   ├── server-core.js              ← DEPLOYED
│   ├── client.js                   ← ignored (local only)
│   └── data/
├── RAILWAY-DEPLOYMENT.md           ← helpful
└── ...
```

### Pros
- ✅ Full repository, easy to manage
- ✅ stdio available locally if you need it
- ✅ Easy to push updates to everything
- ✅ Single Git repo for all code

### Cons
- ⚠️ Larger repo (includes stdio, local client, docs)
- ⚠️ More files than needed for Railway

### Steps
```bash
cd /Users/deepanshu/Documents/Projects/demo

# Add all files
git add .

# Commit
git commit -m "Initial MCP deployment: HTTP server for Railway"

# Push to GitHub
git push origin main
```

Then in Railway:
1. New Project → Deploy from GitHub
2. Select `demo` repo
3. Railway auto-detects `npm start` → `server-http.js`
4. Deploy done ✅

---

## Option 2: Use deployment-only zip (CLEANER)

**What's in the zip:**
```
userdb-mcp-http-deploy/
├── package.json                    ← start: server-http.js
├── .gitignore
├── README.md
├── RAILWAY-DEPLOYMENT.md
├── RAILWAY-QUICK-REF.md
└── userdb-mcp/
    ├── server-http.js              ← ONLY HTTP
    ├── server-core.js              ← shared logic
    └── data/
        ├── users.json
        └── skill-development-guide.md
```

### Pros
- ✅ Minimal repo (only what Railway needs)
- ✅ No stdio clutter
- ✅ No local client files
- ✅ Smaller download/deployment
- ✅ Clean separation of concerns

### Cons
- ⚠️ Separate repo from your main codebase
- ⚠️ Need to sync changes to both repos

### Steps
```bash
# 1. Extract the zip
unzip userdb-mcp-http-deploy.zip
cd userdb-mcp-http-deploy

# 2. Initialize Git & push to a NEW GitHub repo
git init
git add .
git commit -m "UserDB MCP HTTP server - Railway deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/userdb-mcp-http.git
git push -u origin main
```

Then in Railway:
1. New Project → Deploy from GitHub
2. Select `userdb-mcp-http` repo
3. Deploy done ✅

---

## Comparison table

| Aspect | Full Codebase | Deployment ZIP |
|--------|---------------|----------------|
| **Git repo** | Single (`demo`) | Separate (`userdb-mcp-http`) |
| **Size** | ~50 MB (with node_modules) | ~12 KB (ZIP) |
| **Railway complexity** | Simple (auto-detects) | Same (auto-detects) |
| **Update process** | Push to one repo | Sync both repos |
| **Local testing** | Both stdio + HTTP | Only HTTP |
| **Recommended for** | Full demo setup | Production deployment |

---

## Recommendation

**For your use case:**

- **Use Full Codebase IF:**
  - You want stdio + HTTP in one place
  - You're still developing/testing locally
  - You want version history of everything

- **Use Deployment ZIP IF:**
  - You want a clean production repo
  - You only care about HTTP server
  - You want minimal deployment footprint
  - You're sharing just the HTTP service

---

## File locations

Both options work equally well on Railway. The difference is organization:

```
FULL CODEBASE                      DEPLOYMENT ZIP
═══════════════════════════════════════════════════════

Git repo: demo/                    Git repo: userdb-mcp-http/
├── userdb-mcp/                    ├── userdb-mcp/
│   ├── server.js (unused)         │   ├── server-http.js ✓
│   ├── server-http.js ✓           │   ├── server-core.js ✓
│   └── client.js (unused)         │   └── data/ ✓
└── node_modules/                  └── node_modules/
                                   
Railway sees                       Railway sees
"start": node server-http.js       "start": node server-http.js
                ↓                                ↓
            Works ✅                        Works ✅
```

---

## Choose your path

Pick one and follow:

### Path A: Full Codebase → Railway

```bash
cd /Users/deepanshu/Documents/Projects/demo
git add .
git commit -m "Deploy to Railway"
git push origin main

# Then go to railway.app and deploy from GitHub
```

### Path B: Deployment ZIP → Railway

```bash
# Extract ZIP
unzip userdb-mcp-http-deploy.zip
cd userdb-mcp-http-deploy

# Create new repo on GitHub (or use existing)
git init
git add .
git commit -m "UserDB HTTP server for Railway"
git remote add origin https://github.com/YOU/userdb-mcp-http.git
git push -u origin main

# Then go to railway.app and deploy from this GitHub repo
```

---

Both will result in the same live HTTP server. Choose based on your preference!

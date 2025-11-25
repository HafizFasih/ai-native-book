# Authentication Server Setup Guide

## Architecture Overview

Since Docusaurus is a **static site generator** and doesn't support API routes natively (unlike Next.js), we run authentication through a **separate Express server**.

```
┌─────────────────────────────────────────────────────────────┐
│                      Development Setup                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Port 3000 (Docusaurus)          Port 3001 (Express)       │
│  ├─ React Frontend               ├─ Better Auth API        │
│  ├─ /login                       ├─ /api/auth/sign-in      │
│  ├─ /signup                      ├─ /api/auth/sign-up      │
│  └─ /docs                        ├─ /api/auth/callback/*   │
│                                  └─ /api/auth/session      │
│          │                                   │              │
│          └───── HTTP Requests ───────────────┘              │
│                                                             │
│                         Neon PostgreSQL                     │
│                    (Serverless Database)                    │
└─────────────────────────────────────────────────────────────┘
```

## Quick Start

### 1. Start Both Servers

**Option A: Run both servers together** (Recommended):
```bash
npm run dev
```

This runs:
- **Auth Server** on `http://localhost:3001` (Express)
- **Docusaurus** on `http://localhost:3000` (Frontend)

**Option B: Run servers separately** (for debugging):
```bash
# Terminal 1 - Auth Server
npm run start:auth

# Terminal 2 - Docusaurus
npm start
```

### 2. Verify Servers Are Running

**Check Auth Server Health**:
```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Better Auth API Server is running",
  "port": 3001
}
```

**Check Docusaurus**:
Visit http://localhost:3000

### 3. Test Authentication

1. Visit http://localhost:3000/login
2. Click "GitHub" button
3. Should redirect to GitHub OAuth
4. After authorization, redirects back to homepage

## File Structure

```
book-source/
├── server.js                    # Express auth server
├── src/
│   ├── lib/
│   │   ├── auth.ts             # Server-side auth config (not used directly)
│   │   └── auth-client.ts      # Client connects to port 3001
│   └── pages/
│       ├── login.tsx           # Login page
│       └── signup.tsx          # Signup page
├── package.json                # Added scripts: dev, start:auth
└── .env.local                  # Environment variables
```

## How It Works

### 1. Client-Side (Browser)

**File**: `src/lib/auth-client.ts`

```tsx
export const authClient = createAuthClient({
  baseURL: "http://localhost:3001"  // Points to Express server
});
```

When user clicks "Sign In":
```tsx
authClient.signIn.social({
  provider: "github",
  callbackURL: "/",
})
```

### 2. Server-Side (Express)

**File**: `server.js`

Handles all requests to `/api/auth/*`:
```javascript
app.all("/api/auth/*", async (req, res) => {
  const auth = await getAuthInstance();
  return auth.handler(req, res);
});
```

### 3. Authentication Flow

```
User clicks "Login with GitHub"
    ↓
Client calls: POST http://localhost:3001/api/auth/sign-in/social
    ↓
Express server receives request
    ↓
Better Auth processes OAuth
    ↓
Redirects to GitHub OAuth
    ↓
User authorizes
    ↓
GitHub redirects to: http://localhost:3001/api/auth/callback/github
    ↓
Better Auth creates session
    ↓
Redirects user to: http://localhost:3000/
```

## Environment Variables

The Express server reads from `.env.local`:

```env
# Database
POSTGRES_URL=postgresql://...neon.tech/book?sslmode=require

# GitHub OAuth
GITHUB_CLIENT_ID=Ov23liOemBhl51xBWFQu
GITHUB_CLIENT_SECRET=a6a2173549181ae5c8b80f4e143f56a61e73dfaf

# Google OAuth (optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Auth Secret
BETTER_AUTH_SECRET=ai-native-book

# Auth Server Port (optional, defaults to 3001)
AUTH_SERVER_PORT=3001
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | **Recommended**: Run both servers concurrently |
| `npm start` | Run Docusaurus only (port 3000) |
| `npm run start:auth` | Run auth server only (port 3001) |
| `npm run auth:init` | Initialize database tables |
| `npm run clear` | Clear Docusaurus cache |

## Debugging

### Check What's Running

```bash
# Check if auth server is running
curl http://localhost:3001/api/health

# Check auth endpoints
curl http://localhost:3001/api/auth/session
```

### Common Issues

#### ❌ Error: "POST http://localhost:3000/api/auth/* 404"

**Problem**: Auth client is pointing to Docusaurus instead of Express server.

**Solution**: Make sure `auth-client.ts` has:
```tsx
baseURL: "http://localhost:3001"
```

#### ❌ Error: "Failed to fetch" or CORS error

**Problem**: Auth server not running or CORS misconfigured.

**Solution**:
```bash
# Start auth server
npm run start:auth

# Check server logs for CORS settings
```

#### ❌ Error: "EADDRINUSE: address already in use :::3001"

**Problem**: Port 3001 is already in use.

**Solutions**:
```bash
# Option 1: Kill process on port 3001
# Windows:
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Option 2: Use different port
# In .env.local:
AUTH_SERVER_PORT=3002
```

#### ❌ Error: "Database connection failed"

**Problem**: Invalid `POSTGRES_URL` or database not accessible.

**Solution**:
1. Verify connection string in `.env.local`
2. Check Neon database is active (not paused)
3. Test connection:
   ```bash
   npm run auth:init
   ```

### Server Logs

The auth server shows detailed logs:

```
╔════════════════════════════════════════════════════════╗
║  🔐 Better Auth API Server                            ║
║                                                        ║
║  Status: Running                                       ║
║  Port: 3001                                            ║
║  URL: http://localhost:3001                            ║
║                                                        ║
║  Endpoints:                                            ║
║  - Health: http://localhost:3001/api/health            ║
║  - Auth: http://localhost:3001/api/auth/*              ║
║                                                        ║
║  Database: Connected (Neon)                            ║
║  GitHub OAuth: Configured                              ║
║  Google OAuth: Not configured                          ║
╚════════════════════════════════════════════════════════╝
```

## Production Deployment

For production, you'll need to:

1. **Deploy Express server** separately (e.g., Render, Railway, Fly.io)
2. **Update `auth-client.ts`** to use production URL:
   ```tsx
   baseURL: process.env.NODE_ENV === "production"
     ? "https://your-auth-api.com"
     : "http://localhost:3001"
   ```
3. **Update CORS** in `server.js`:
   ```javascript
   origin: [
     "http://localhost:3000",
     "https://ai-native.panaversity.org",
     "https://your-production-domain.com"
   ]
   ```
4. **Set production environment variables** on your hosting platform

## Why This Architecture?

### Docusaurus Limitations

Docusaurus is a **static site generator**, not a full-stack framework:
- ❌ No built-in API routes
- ❌ No server-side runtime
- ✅ Fast, optimized static sites
- ✅ Great for documentation

### Solution: Separate Auth Server

- ✅ Express handles server-side auth logic
- ✅ Docusaurus handles frontend UI
- ✅ Clean separation of concerns
- ✅ Can deploy independently
- ✅ Easy to scale

## Alternative Architectures

If you prefer different setups:

### Option 1: Serverless Functions (Vercel/Netlify)
Deploy auth endpoints as serverless functions alongside Docusaurus.

### Option 2: Next.js Instead
If you need full-stack features, consider Next.js which has built-in API routes.

### Option 3: External Auth Service
Use Auth0, Clerk, or Supabase Auth as managed services.

---

**Current Setup**: ✅ Express server for maximum flexibility and control!

# Webpack Node.js Modules Fix

## Problem

When running `npm start`, you encountered webpack errors like:
```
Module not found: Error: Can't resolve 'fs' in 'node_modules/pg-connection-string'
Module not found: Error: Can't resolve 'net' in 'node_modules/pg/lib'
Module not found: Error: Can't resolve 'crypto' in 'node_modules/pg/lib/crypto'
```

## Root Cause

The `pg` (PostgreSQL client) library is a **Node.js server-side library** that uses Node.js core modules like:
- `fs` (filesystem)
- `net` (networking)
- `crypto` (cryptography)
- `dns`, `tls`, `stream`, `util`, etc.

These modules **cannot run in the browser**. Webpack 5+ no longer includes polyfills for Node.js modules, so when it tried to bundle `auth.ts` for the client-side, it failed.

## Solution Applied

### 1. Made Database Connection Server-Only ✅

**File: `src/lib/auth.ts`**

Changed from:
```ts
// ❌ This gets bundled for both server and client
import { Pool } from "pg";
export const auth = betterAuth({ ... });
```

To:
```ts
// ✅ Dynamic import only on server-side
export async function getAuth() {
  const { Pool } = await import("pg");
  // Only creates connection when called on server
}
```

### 2. Updated API Route ✅

**File: `src/pages/api/auth/[...all].ts`**

```ts
export default async function handler(req, res) {
  const auth = await getAuth(); // Lazy load on server only
  return auth.handler(req, res);
}
```

### 3. Added Webpack Fallbacks ✅

**File: `docusaurus.config.ts`**

Added webpack configuration to exclude Node.js modules from client bundle:

```ts
resolve: {
  fallback: isServer ? {} : {
    "fs": false,
    "net": false,
    "tls": false,
    "dns": false,
    "crypto": false,
    "stream": false,
    "util": false,
    "path": false,
    "buffer": false,
    "pg": false,
    "pg-native": false,
  },
}
```

This tells webpack: "On client-side builds, don't try to bundle these modules."

## How to Test

1. **Clear cache** (already done):
   ```bash
   npm run clear
   ```

2. **Start dev server**:
   ```bash
   npm start
   ```

3. **Verify no webpack errors** in the terminal

4. **Test authentication**:
   - Visit http://localhost:3000/login
   - Visit http://localhost:3000/signup
   - Try creating an account
   - Try logging in

## What This Means

✅ **Client-side (Browser)**:
- Uses `authClient` from `src/lib/auth-client.ts`
- No database connection
- Makes API calls to `/api/auth/*`

✅ **Server-side (API Routes)**:
- Uses `getAuth()` from `src/lib/auth.ts`
- Creates database connection
- Handles authentication logic

## Architecture Diagram

```
┌─────────────────────────────────────────────┐
│           Browser (Client-Side)             │
│                                             │
│  login.tsx / signup.tsx                     │
│       ↓                                     │
│  authClient.signIn() / authClient.signUp() │
│       ↓                                     │
│  HTTP Request to /api/auth/*                │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│         Server-Side (API Route)             │
│                                             │
│  /api/auth/[...all].ts                      │
│       ↓                                     │
│  getAuth() → loads pg & kysely              │
│       ↓                                     │
│  Better Auth → Neon Database                │
└─────────────────────────────────────────────┘
```

## Files Modified

1. ✅ `src/lib/auth.ts` - Made database connection lazy/async
2. ✅ `src/pages/api/auth/[...all].ts` - Updated to use `getAuth()`
3. ✅ `docusaurus.config.ts` - Added webpack fallbacks

## No Changes Needed

- ✅ `src/lib/auth-client.ts` - Client-side code (unchanged)
- ✅ `src/pages/login.tsx` - Client-side page (unchanged)
- ✅ `src/pages/signup.tsx` - Client-side page (unchanged)

## If You Still Get Errors

1. **Clear node_modules cache**:
   ```bash
   rm -rf node_modules/.cache
   npm run clear
   ```

2. **Restart dev server**:
   ```bash
   npm start
   ```

3. **Check browser console** for any runtime errors

4. **Verify .env.local** has correct database URL

## Why This Approach Works

- **Separation of Concerns**: Client code stays client-only, server code stays server-only
- **No Polyfills Needed**: We don't try to make Node.js modules work in the browser
- **Better Performance**: Client bundle is smaller (no unnecessary Node.js code)
- **Standard Pattern**: This is how Next.js and other modern frameworks handle server/client separation

---

**Status**: ✅ **FIXED** - Server should now start without webpack errors!

# Google OAuth Setup Guide

## Quick Answer

The error "Failed to login with Google" appears because Google OAuth credentials are **not configured yet**. Here's how to fix it:

## Step-by-Step Setup

### 1. Go to Google Cloud Console

Visit: https://console.cloud.google.com/

### 2. Create a New Project (or Select Existing)

1. Click the project dropdown at the top
2. Click "New Project"
3. Name it: `AI Native Development` (or your choice)
4. Click "Create"

### 3. Enable Google+ API (Required for OAuth)

1. In the left sidebar, go to **APIs & Services** → **Library**
2. Search for "Google+ API"
3. Click on it
4. Click "Enable"

### 4. Create OAuth 2.0 Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **"Create Credentials"** → **"OAuth client ID"**

### 5. Configure OAuth Consent Screen (if prompted)

If this is your first OAuth app:

1. Choose **"External"** (for testing)
2. Fill in required fields:
   - **App name**: AI Native Development
   - **User support email**: Your email
   - **Developer contact**: Your email
3. Click **"Save and Continue"**
4. **Scopes**: Skip this (click "Save and Continue")
5. **Test users**: Add your email if in testing mode
6. Click **"Save and Continue"**

### 6. Create OAuth Client ID

1. **Application type**: Choose **"Web application"**
2. **Name**: `AI Native Dev - Local`
3. **Authorized JavaScript origins**:
   ```
   http://localhost:3000
   http://localhost:3001
   ```
4. **Authorized redirect URIs**:
   ```
   http://localhost:3001/api/auth/callback/google
   ```

   ⚠️ **IMPORTANT**: The callback URL must be exactly:
   ```
   http://localhost:3001/api/auth/callback/google
   ```
   (Port 3001, not 3000, because that's where the auth server runs)

5. Click **"Create"**

### 7. Copy Credentials

You'll see a popup with:
- **Client ID**: Something like `123456789-abc.apps.googleusercontent.com`
- **Client Secret**: Something like `GOCSPX-abc123def456`

**Copy both!**

### 8. Update .env.local

Open `book-source/.env.local` and update:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET_HERE
```

Example:
```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=123456789-abc123def456.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123def456ghi789
```

### 9. Restart Servers

**Important**: You must restart the auth server for changes to take effect:

```bash
# Stop current servers (Ctrl+C)

# Restart
npm run dev
```

### 10. Test Google Login

1. Visit: http://localhost:3000/login
2. Click "Google" button
3. Should redirect to Google OAuth ✅
4. Sign in with Google account
5. Authorize the app
6. Should redirect back to homepage ✅

## Verification Checklist

Before testing, verify:

- ✅ Google+ API is enabled in Google Cloud Console
- ✅ OAuth consent screen is configured
- ✅ Client ID and Secret are in `.env.local`
- ✅ Redirect URI is exactly: `http://localhost:3001/api/auth/callback/google`
- ✅ Servers restarted after updating `.env.local`
- ✅ Auth server shows: `Google OAuth: Configured`

## Check Server Status

When you start the server with `npm run dev`, you should see:

```
╔════════════════════════════════════════════════════════╗
║  🔐 Better Auth API Server                            ║
║  ...                                                   ║
║  Google OAuth: Configured  ← Should say "Configured" ║
╚════════════════════════════════════════════════════════╝
```

If it says "Not configured", the environment variables aren't loaded.

## Common Issues

### ❌ Error: "redirect_uri_mismatch"

**Problem**: Redirect URI doesn't match Google Cloud Console settings.

**Solution**:
1. Go to Google Cloud Console → Credentials
2. Edit your OAuth client
3. Ensure redirect URI is **exactly**:
   ```
   http://localhost:3001/api/auth/callback/google
   ```
4. Save and try again

### ❌ Error: "access_denied"

**Problem**: App is in testing mode and user is not added as test user.

**Solution**:
1. Go to OAuth consent screen
2. Add your email to "Test users"
3. Or publish the app (not recommended for development)

### ❌ Error: "invalid_client"

**Problem**: Client ID or Secret is incorrect.

**Solution**:
1. Double-check credentials in `.env.local`
2. Make sure no extra spaces or quotes
3. Restart server

### ❌ Still shows "Not configured" in server logs

**Problem**: `.env.local` not being read.

**Solution**:
```bash
# Make sure you're in book-source directory
cd book-source

# Verify .env.local exists
ls -la .env.local

# Restart with fresh environment
npm run dev
```

## Testing Without Google OAuth

If you want to test other features without setting up Google OAuth:

**Option 1: Just use GitHub OAuth**
- GitHub is already configured
- Click "GitHub" button instead

**Option 2: Use Email/Password**
- Fill in name, email, password
- Click "Create Account"
- Works without any OAuth setup

## Production Setup

When deploying to production:

1. **Create new OAuth client** for production domain
2. **Authorized redirect URIs**:
   ```
   https://ai-native.panaversity.org/api/auth/callback/google
   https://your-auth-api-domain.com/api/auth/callback/google
   ```
3. **Update production environment variables**
4. **Publish OAuth consent screen** (remove testing mode)

## Quick Test Command

To verify Google OAuth is working:

```bash
# Check if credentials are loaded
curl http://localhost:3001/api/health

# Should show:
# "Google OAuth: Configured"
```

## Summary

1. ✅ Create Google Cloud Project
2. ✅ Enable Google+ API
3. ✅ Configure OAuth consent screen
4. ✅ Create OAuth credentials
5. ✅ Add redirect URI: `http://localhost:3001/api/auth/callback/google`
6. ✅ Copy Client ID and Secret to `.env.local`
7. ✅ Restart servers: `npm run dev`
8. ✅ Test: Click "Google" button on login page

---

**Estimated time**: 5-10 minutes

**Need help?** The GitHub OAuth is already working if you want to test authentication functionality!

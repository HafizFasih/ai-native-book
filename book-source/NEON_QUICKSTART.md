# Neon DB Quick Start Guide

This is a quick reference for setting up authentication with Neon DB.

## ✅ Current Status

Your project is **already configured** with:
- ✅ Neon DB connection in `src/lib/auth.ts`
- ✅ Database credentials in `.env.local`
- ✅ Migration script created at `scripts/init-auth-db.js`
- ✅ **Database tables created successfully!**

## 🎯 What's Next?

### 1. Set Up Google OAuth (Optional)

If you want Google login:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Update `.env.local`:
   ```env
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret
   ```

### 2. Verify Your GitHub OAuth Setup

Your GitHub OAuth is already configured:
- Client ID: `Ov23liOemBhl51xBWFQu`
- Make sure the callback URL is set to: `http://localhost:3000/api/auth/callback/github`

To verify/update:
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Find your OAuth App
3. Ensure "Authorization callback URL" is: `http://localhost:3000/api/auth/callback/github`

### 3. Start Development Server

```bash
cd book-source
npm start
```

### 4. Test Authentication

Visit these pages:
- **Login**: http://localhost:3000/login
- **Signup**: http://localhost:3000/signup

Try:
- ✅ Email/Password signup
- ✅ Email/Password login
- ✅ GitHub OAuth login (if configured)
- ✅ Google OAuth login (if configured)

## 🗄️ Database Tables Created

Your Neon database now has these tables:

| Table | Purpose |
|-------|---------|
| `users` | User account information |
| `sessions` | Active user sessions |
| `accounts` | OAuth provider connections |
| `verification_tokens` | Email verification (for future use) |

## 🔍 Verify Database Tables

You can verify the tables were created in Neon Console:

1. Go to [Neon Console](https://console.neon.tech/)
2. Select your project
3. Go to "SQL Editor"
4. Run this query:
   ```sql
   SELECT table_name
   FROM information_schema.tables
   WHERE table_schema = 'public';
   ```

You should see: `users`, `sessions`, `accounts`, `verification_tokens`

## 📁 Project Structure

```
book-source/
├── src/
│   ├── lib/
│   │   ├── auth.ts              # ✅ Neon + Better Auth config
│   │   └── auth-client.ts       # ✅ Client-side hooks
│   └── pages/
│       ├── api/auth/[...all].ts # ✅ API routes
│       ├── login.tsx            # ✅ Login page
│       └── signup.tsx           # ✅ Signup page
├── scripts/
│   └── init-auth-db.js          # ✅ Migration script
├── .env.local                   # ✅ Your credentials
└── .env.example                 # Template

✅ = Already created and configured
```

## 🔧 Troubleshooting

### Connection Issues

If you get database connection errors:

1. **Check connection string** in `.env.local`
2. **Verify Neon database is active** (not paused)
3. **Test connection**:
   ```bash
   npm run auth:init
   ```

### OAuth Issues

**GitHub OAuth not working?**
- Verify callback URL matches exactly: `http://localhost:3000/api/auth/callback/github`
- Check Client ID and Secret in `.env.local`

**Google OAuth not working?**
- Make sure you've set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- Verify callback URL: `http://localhost:3000/api/auth/callback/google`

### Page Not Found

If `/login` or `/signup` shows 404:
- Clear Docusaurus cache: `npm run clear`
- Restart dev server: `npm start`

## 🚀 Next Steps

1. **Test authentication** with email/password
2. **Add Google OAuth** if needed
3. **Add protected routes** to your app
4. **Customize login/signup pages** styling

## 📚 Additional Resources

- [Better Auth Docs](https://www.better-auth.com/docs)
- [Neon Docs](https://neon.tech/docs)
- [Full Setup Guide](./AUTH_SETUP.md)

---

**Need help?** Check `AUTH_SETUP.md` for detailed documentation.

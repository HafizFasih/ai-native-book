# Authentication Setup Guide

This guide will help you set up Better Auth authentication for the Docusaurus project with GitHub, Google, and Email providers.

## Prerequisites

- Node.js >= 20.0
- PostgreSQL database (local or cloud-hosted)
- GitHub OAuth App credentials
- Google OAuth 2.0 credentials

## Installation

The required packages are already installed:
- `better-auth` - Authentication library
- `kysely` - SQL query builder for database operations

## Database Setup with Neon

This project is configured to use **Neon** (serverless Postgres) as the database.

### 1. Create a Neon Database

1. Go to [Neon Console](https://console.neon.tech/)
2. Sign in or create a new account
3. Create a new project
4. Your database will be created automatically

### 2. Get Your Connection String

1. In Neon Console, click on your project
2. Go to "Dashboard" → "Connection Details"
3. Copy the **Pooled connection** string (recommended for serverless)
4. It will look like:
   ```
   postgresql://user:password@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Update `POSTGRES_URL` in `.env.local` with your Neon connection string

### 4. Run Database Migration

Run the custom migration script to create all required tables:

```bash
npm run auth:init
```

This will create:
- `users` table - Store user accounts
- `sessions` table - Manage user sessions
- `accounts` table - OAuth provider connections
- `verification_tokens` table - Email verification tokens
- Indexes for optimal performance

## OAuth Provider Setup

### GitHub OAuth App

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the details:
   - **Application name**: AI Native Development (or your choice)
   - **Homepage URL**: `http://localhost:3000` (for development)
   - **Authorization callback URL**: `http://localhost:3000/api/auth/callback/github`
4. Click "Register application"
5. Copy the **Client ID** and generate a **Client Secret**

For production, add another OAuth app with your production URL:
- **Homepage URL**: `https://ai-native.panaversity.org`
- **Callback URL**: `https://ai-native.panaversity.org/api/auth/callback/github`

### Google OAuth 2.0

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth client ID"
5. Configure the OAuth consent screen if prompted
6. Choose "Web application" as the application type
7. Add authorized redirect URIs:
   - Development: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://ai-native.panaversity.org/api/auth/callback/google`
8. Copy the **Client ID** and **Client Secret**

## Environment Variables

1. Copy the `.env.example` file to `.env.local`:

```bash
cp .env.example .env.local
```

2. Fill in the environment variables in `.env.local`:

```env
# Database
POSTGRES_URL=postgresql://user:password@localhost:5432/dbname

# GitHub OAuth
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Better Auth Secret (generate a random string)
BETTER_AUTH_SECRET=your-random-secret-key-here
```

To generate a random secret key, you can use:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## File Structure

The authentication implementation consists of:

```
book-source/
├── src/
│   ├── lib/
│   │   ├── auth.ts              # Better Auth server configuration
│   │   └── auth-client.ts       # Better Auth client hooks
│   └── pages/
│       ├── api/
│       │   └── auth/
│       │       └── [...all].ts  # API route handler
│       ├── login.tsx            # Login page
│       ├── signup.tsx           # Signup page
│       └── auth.module.css      # Auth pages styles
├── .env.local                   # Your environment variables (gitignored)
└── .env.example                 # Environment variables template
```

## Usage

### Start the Development Servers

```bash
cd book-source
npm run dev
```

This command runs both the Express Better Auth server (port 3001) and the Docusaurus site (port 3000) so email/password plus Google and GitHub login work out of the box.

Need to debug one side? You can run them independently:

```bash
# Terminal 1
npm run start:auth

# Terminal 2
npm start
```

### Access Authentication Pages

- Login: http://localhost:3000/login
- Signup: http://localhost:3000/signup

### Authentication Flow

1. **Email/Password Signup:**
   - User fills in name, email, and password
   - Click "Create Account"
   - Automatically logged in and redirected to home

2. **Email/Password Login:**
   - User enters email and password
   - Click "Sign In"
   - Redirected to home on success

3. **Social Login (GitHub/Google):**
   - Click the GitHub or Google button
   - Redirected to OAuth provider
   - Authorize the application
   - Redirected back and logged in

## Using Authentication in Components

You can use the Better Auth client hooks in any React component:

```tsx
import { useSession, signOut } from "@/lib/auth-client";

function MyComponent() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (!session) {
    return <div>Not logged in</div>;
  }

  return (
    <div>
      <p>Welcome, {session.user.name}!</p>
      <button onClick={() => signOut()}>Sign Out</button>
    </div>
  );
}
```

## Security Considerations

⚠️ **Important for Production:**

1. **Email Verification**: Currently disabled for development. Enable it in production:
   ```ts
   // In src/lib/auth.ts
   emailAndPassword: {
     enabled: true,
     requireEmailVerification: true, // Change to true
   }
   ```

2. **Environment Variables**: Never commit `.env.local` to version control

3. **HTTPS**: Always use HTTPS in production

4. **Secret Key**: Use a strong, randomly generated secret

5. **Rate Limiting**: Consider adding rate limiting to prevent brute force attacks

6. **CORS**: Configure trusted origins appropriately

## Troubleshooting

### Database Connection Issues

- Verify your `POSTGRES_URL` is correct
- Ensure your database is running
- Check firewall rules if using a remote database

### OAuth Errors

- Verify callback URLs match exactly (including http/https)
- Ensure client IDs and secrets are correct
- Check that OAuth apps are configured for the correct domain

### Build Errors

- Make sure all environment variables are set
- Clear the `.docusaurus` cache: `npm run clear`
- Rebuild: `npm run build`

## Next Steps

Now that authentication is set up, you can:

1. Add protected routes/pages
2. Implement role-based access control
3. Add middleware to check authentication status
4. Create user profile pages
5. Add session management features

## Additional Resources

- [Better Auth Documentation](https://www.better-auth.com/docs)
- [Better Auth Examples](https://github.com/better-auth/better-auth/tree/main/examples)
- [Kysely Documentation](https://kysely.dev/)


C:\ngrok-v3-stable-windows-amd64\ngrok.exe http --url=valid-husky-willingly.ngrok-free.app 8000
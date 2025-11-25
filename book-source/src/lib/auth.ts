/**
 * Better Auth Server Configuration
 * This file should only be imported in server-side code (API routes)
 * DO NOT import this in client-side components
 */

// Dynamic import to prevent bundling for client-side
let authInstance: any = null;

export async function getAuth() {
  if (authInstance) return authInstance;

  // Only import pg and kysely on server side
  const { betterAuth } = await import("better-auth");
  const { Pool } = await import("pg");
  const { Kysely, PostgresDialect } = await import("kysely");

  // Create PostgreSQL connection pool for Neon
  const pool = new Pool({
    connectionString: process.env.POSTGRES_URL,
    ssl: {
      rejectUnauthorized: false, // Required for Neon
    },
  });

  // Create Kysely instance
  const db = new Kysely({
    dialect: new PostgresDialect({
      pool,
    }),
  });

  // Initialize Better Auth with GitHub, Google, and Email providers
  authInstance = betterAuth({
    database: db,
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false, // Set to true in production
    },
    socialProviders: {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID || "",
        clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
      },
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID || "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      },
    },
    trustedOrigins: [
      "http://localhost:3000",
      "https://ai-native.panaversity.org",
    ],
  });

  return authInstance;
}

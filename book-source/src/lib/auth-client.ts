import { createAuthClient } from "better-auth/react";

const safeProcessEnv =
  typeof process !== "undefined" && process.env ? process.env : undefined;

const runtimeOverride =
  typeof globalThis !== "undefined" && (globalThis as AnyWithAuthBase)?.__BETTER_AUTH_BASE_URL__;

type AnyWithAuthBase = {
  __BETTER_AUTH_BASE_URL__?: string;
};

function getEnvVar(key: string) {
  return safeProcessEnv?.[key];
}

/**
 * Resolve the Better Auth base URL at runtime so we can talk to the
 * Express auth server in development (port 3001) while defaulting to
 * the same origin in production. Provide an escape hatch via
 * BETTER_AUTH_BASE_URL for custom deployments.
 */
function resolveBaseURL() {
  if (runtimeOverride) {
    return runtimeOverride;
  }

  if (typeof window !== "undefined") {
    const { hostname, port, origin } = window.location;
    if (hostname === "localhost" && port === "3000") {
      return "http://localhost:3001";
    }
    return origin;
  }

  const envOverride = getEnvVar("BETTER_AUTH_BASE_URL");
  if (envOverride) {
    return envOverride;
  }

  const nodeEnv = getEnvVar("NODE_ENV") || "production";
  if (nodeEnv !== "production") {
    return getEnvVar("LOCAL_AUTH_SERVER_URL") || "http://localhost:3001";
  }

  return getEnvVar("SITE_URL") || "https://ai-native.panaversity.org";
}

export const authClient = createAuthClient({
  baseURL: resolveBaseURL(),
  fetchOptions: {
    credentials: "include",
  },
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;

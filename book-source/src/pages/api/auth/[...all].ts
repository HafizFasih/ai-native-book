import type { NextApiRequest, NextApiResponse } from "@docusaurus/types";
import { getAuth } from "@/lib/auth";

/**
 * Better Auth API handler for all authentication routes
 * Handles: /api/auth/sign-in, /api/auth/sign-up, /api/auth/callback/*, etc.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const auth = await getAuth();
  return auth.handler(req, res);
}

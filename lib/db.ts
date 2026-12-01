import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

type Sql = NeonQueryFunction<false, false>;

let cached: Sql | null = null;

/**
 * One shared door to the database.
 *
 * Every API route borrows this instead of opening its own connection.
 * We look up DATABASE_URL when a request arrives, not when the file loads,
 * so a missing environment variable produces a clear runtime error instead of
 * breaking the build.
 */
export function db(): Sql {
  if (cached) return cached;

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is missing. Set it in .env.local for local development, " +
        "or in your Vercel project settings for production.",
    );
  }

  cached = neon(databaseUrl);
  return cached;
}

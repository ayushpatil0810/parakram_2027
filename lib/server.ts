import { Pool } from "pg";
import { betterAuth } from "better-auth";
import { canonical } from "./model";

const cache = globalThis as typeof globalThis & { parakramPool?: Pool };
export function pool() {
  if (!process.env.DATABASE_URL) throw new Error("Database not configured");
  if (!cache.parakramPool) {
    cache.parakramPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 4,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 15000,
    });
    cache.parakramPool.on("error", (error) => console.error("Idle database connection lost", error.name));
  }
  return cache.parakramPool;
}
export function configured() {
  const env = process.env;
  return Boolean(
    env.DATABASE_URL &&
    env.BETTER_AUTH_URL &&
    (env.BETTER_AUTH_SECRET?.length ?? 0) >= 32 &&
    env.GOOGLE_CLIENT_ID &&
    env.GOOGLE_CLIENT_SECRET,
  );
}
function buildAuth() {
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: pool(),
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        prompt: "select_account",
        redirectURI: process.env.GOOGLE_REDIRECT_URI || undefined,
      },
    },
    databaseHooks: {
      user: { create: { before: async (user) => !!(user.emailVerified && canonical(user.email)) } },
    },
    emailAndPassword: { enabled: false },
    account: { accountLinking: { enabled: false } },
    rateLimit: { enabled: true, storage: "database" },
  });
}
let instance: ReturnType<typeof buildAuth>;
export function auth() {
  if (!configured()) throw new Error("Sign-in unavailable");
  return (instance ??= buildAuth());
}

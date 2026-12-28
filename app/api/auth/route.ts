import { auth, configured } from "@/lib/server";

// The supplied OAuth client registers /api/auth as its redirect URI.
// Pass the original query and cookies to Better Auth for state and PKCE checks.
export async function GET(request: Request) {
  if (!configured() || !process.env.GOOGLE_REDIRECT_URI) return new Response(null, { status: 404 });
  const url = new URL(request.url);
  url.pathname = "/api/auth/callback/google";
  return auth().handler(new Request(url, { headers: request.headers }));
}

import { auth, configured } from "@/lib/server";
async function handle(req: Request) {
  if (!configured()) return Response.json({ message: "Sign-in is unavailable" }, { status: 503 });
  return auth().handler(req);
}
export { handle as GET, handle as POST };

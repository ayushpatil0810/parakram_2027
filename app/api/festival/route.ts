import { command } from "@/lib/model";
import {
  actorFor,
  change,
  failure,
  identity,
  personal,
  Problem,
  transaction,
  unavailable,
  workspace,
} from "@/lib/festival";
import { configured } from "@/lib/server";

export async function GET(req: Request) {
  const staff = new URL(req.url).searchParams.has("staff");
  const headers = { "Cache-Control": "private, no-store" };
  if (!configured()) return Response.json(unavailable, { headers });
  try {
    const user = await identity(req);
    return Response.json(
      await transaction(async (db) => {
        const actor = await actorFor(db, user);
        return staff && actor && actor.role !== "student" ? workspace(db, actor) : personal(db, actor);
      }),
      { headers },
    );
  } catch (e) {
    return failure(e);
  }
}
export async function POST(req: Request) {
  try {
    if (
      !configured() ||
      req.headers.get("origin") !== new URL(process.env.BETTER_AUTH_URL!).origin ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      throw new Problem("Invalid request.", 403);
    const user = await identity(req);
    if (!user) throw new Problem("Sign in again.", 401);
    const cmd = command.parse(await req.json());
    await transaction(async (db) => {
      const actor = await actorFor(db, user);
      if (!actor) throw new Problem("Sign in again.", 401);
      return change(db, actor, cmd);
    });
    return Response.json({ ok: true });
  } catch (e) {
    return failure(e);
  }
}

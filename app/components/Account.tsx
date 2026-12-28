"use client";
import { useCallback, useEffect, useState } from "react";
import { createAuthClient } from "better-auth/react";
import type { Command, PublicData, Workspace } from "@/lib/model";

const client = createAuthClient();
async function request(url: string, init?: RequestInit) {
  const res = await fetch(url, { cache: "no-store", ...init });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) throw new Error(json?.error || "Server unavailable. Refresh before trying again.");
  return json;
}
export function useFestival(staff = false) {
  const [data, setData] = useState<PublicData | Workspace>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(() => {
    return request("/api/festival" + (staff ? "?staff" : "")).then(
      (value) => {
        setData(value);
        setError("");
        return true;
      },
      (e: Error) => {
        setError(e.message);
        return false;
      },
    );
  }, [staff]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  async function run(cmd: Command) {
    if (busy) return false;
    setBusy(true);
    setError("");
    try {
      await request("/api/festival", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cmd),
      });
      return await refresh();
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { data, busy, error, setError, run, refresh };
}
export function Account({ data, before }: { data?: PublicData; before?: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function sign() {
    setBusy(true);
    try {
      if (data?.actor) {
        const result = await client.signOut();
        if (result.error) throw Error();
        sessionStorage.removeItem("parakram-design");
        location.reload();
      } else {
        before?.();
        const result = await client.signIn.social({
          provider: "google",
          callbackURL: location.pathname,
          errorCallbackURL: location.pathname + "?signin=failed",
        });
        if (result.error) throw Error();
      }
    } catch {
      setError("Couldn’t sign in or out. Try again.");
      setBusy(false);
    }
  }
  const failed = data && !data.actor && typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("signin");
  return (
    <div className="pk-account">
      {data?.actor && <span>{data.actor.email}</span>}
      <button
        className={data?.actor ? "text-btn" : "action"}
        disabled={!data?.enabled || busy}
        onClick={sign}
        type="button"
      >
        {busy
          ? "One moment…"
          : data?.actor
            ? "Sign out"
            : !data
              ? "Connecting…"
              : data.enabled
                ? "Continue with Google"
                : "Sign-in opens soon"}
      </button>
      {error && <span role="alert">{error}</span>}
      {failed && !error && <span role="alert">Use a verified personal Gmail account.</span>}
    </div>
  );
}

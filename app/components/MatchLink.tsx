"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, type ComponentProps } from "react";
import { reducedMotion } from "./FieldEffects";

let reveal: (() => void) | undefined;

// Resolve the snapshot when the new route commits. A slow network must never
// hold a frozen frame over the browser's normal loading and error handling.
export function PageReady() {
  const path = usePathname();
  useLayoutEffect(() => { reveal?.(); }, [path]);
  return null;
}

export default function MatchLink(props: ComponentProps<typeof Link>) {
  const router = useRouter();
  return <Link {...props} onNavigate={e => {
    const href = props.href;
    if (typeof href !== "string" || !href.startsWith("/") || href.includes("#")
        || href === location.pathname || !document.startViewTransition || reducedMotion()) return;
    e.preventDefault();
    reveal?.();
    document.startViewTransition(() => new Promise<void>(resolve => {
      const finish = () => {
        clearTimeout(stop);
        if (reveal === finish) reveal = undefined;
        resolve();
      };
      const stop = setTimeout(finish, 400);
      reveal = finish;
      router.push(href);
    }));
  }}/>;
}

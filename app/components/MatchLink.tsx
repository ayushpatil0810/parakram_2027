"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, type ComponentProps } from "react";
import { reducedMotion } from "./FieldEffects";
import { playSound } from "./sound";

let reveal: (() => void) | undefined;

// Resolve the snapshot when the new route commits. A slow network must never
// hold a frozen frame over the browser's normal loading and error handling.
export function PageReady() {
  const path = usePathname();
  useLayoutEffect(() => { reveal?.(); }, [path]);
  return <svg aria-hidden="true" className="match-ball" viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="94" fill="#b21610" stroke="#0c1017" strokeWidth="6"/>
    <path d="M11 111A90 90 0 0 1 175 51Q129 121 11 111" fill="#fa4b12"/>
    <path d="M21 124Q87 199 189 92A90 90 0 0 1 21 124" fill="#741313"/>
    <path d="M38 71Q51 34 87 32" fill="none" stroke="#fffbea" strokeWidth="9" strokeLinecap="round"/>
    <g stroke="#fffbea" fill="none" strokeWidth="4">
      <path d="M175 49Q93 38 48 176" strokeWidth="7"/>
      <path d="M169 39Q85 27 39 168M162 29Q76 16 31 161M181 59Q101 49 57 182M187 69Q111 62 67 186" strokeDasharray="6 4"/>
    </g>
    <path d="M4 80Q22 -5 110 5M196 115Q178 204 88 194" fill="none" stroke="#fffbea" strokeWidth="5"/>
  </svg>;
}

export default function MatchLink(props: ComponentProps<typeof Link>) {
  const router = useRouter();
  return <Link {...props} onNavigate={e => {
    const href = props.href;
    if (typeof href !== "string" || !href.startsWith("/") || href.includes("#")
        || href === location.pathname) return;
    playSound("strike");
    if (!document.startViewTransition || reducedMotion()) return;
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

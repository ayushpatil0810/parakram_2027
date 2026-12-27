"use client";

import Link from "@/app/components/MatchLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Arrow, Crest, Cross } from "./Graphics";

const links = [["Home", "/"], ["About", "/#about"], ["Sports", "/sports"], ["Schedule", "/#schedule"], ["Jersey", "/jersey"]];

export default function Navigation() {
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const items = links.map(([label, href]) =>
    <Link key={label} href={href} aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}
      onClick={() => menu.current?.close()}>{label}</Link>
  );
  useEffect(() => {
    const query = matchMedia("(min-width: 801px)");
    const close = () => menu.current?.close();
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, []);
  return <header className="mast">
    <Link className="crest" href="/" aria-label="Parakram home"><Crest/></Link>
    <nav aria-label="Main">{items}</nav>
    <Link className="action" href="/register">Register <Arrow angle={-45}/></Link>
    <button className="hamburger" aria-label="Open menu" onClick={() => menu.current?.showModal()}><span/><span/></button>
    <dialog ref={menu} className="mobile-menu" aria-label="Site menu">
      <button className="round" aria-label="Close menu" onClick={() => menu.current?.close()}><Cross close/></button>
      <nav aria-label="Mobile">{items}</nav>
    </dialog>
  </header>;
}

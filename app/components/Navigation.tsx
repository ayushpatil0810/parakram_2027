"use client";

import Link from "@/app/components/MatchLink";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { hasSound, toggleSound } from "./sound";
import { Arrow, Crest, Cross } from "./Graphics";

const links = [["Home", "/"], ["About", "/#about"], ["Sports", "/sports"], ["Schedule", "/#schedule"], ["My order", "/orders"]];

export default function Navigation() {
  const menu = useRef<HTMLDialogElement>(null);
  const [sound,setSound] = useState(hasSound);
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
    <Link className="crest" href="/" aria-label="Parakram home">
      <Crest/>
      <span aria-hidden="true">×</span>
      <Image src="/college-logo.png" width={8847} height={2561} alt="DYP DPU"
        sizes="(max-width: 480px) 100px, 160px" loading="eager"/>
    </Link>
    <nav aria-label="Main">{items}</nav>
    <button className="audio-toggle" type="button" aria-label="Sound effects" aria-pressed={sound}
      title={sound?"Mute sound effects":"Enable sound effects"} onClick={()=>setSound(toggleSound())}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M3 9H7L12 5V19L7 15H3Z" fill="currentColor"/>
        <path d={sound?"M16 8Q20 12 16 16M19 5Q26 12 19 19":"M16 9L22 15M16 15L22 9"}/>
      </svg>
    </button>
    <Link className="action" href="/jersey">Get jersey <Arrow angle={-45}/></Link>
    <button className="hamburger" aria-label="Open menu" onClick={() => menu.current?.showModal()}><span/><span/></button>
    <dialog ref={menu} className="mobile-menu" aria-label="Site menu">
      <button className="round" aria-label="Close menu" onClick={() => menu.current?.close()}><Cross close/></button>
      <nav aria-label="Mobile">{items}</nav>
    </dialog>
  </header>;
}

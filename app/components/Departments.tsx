"use client";

import { useEffect, useRef, useState } from "react";
import { departments } from "../data/departments";
import { Arrow } from "./Graphics";
import Link from "./MatchLink";

export default function Departments() {
  const [chant, setChant] = useState("");
  const [scrollChant, setScrollChant] = useState("");
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = section.current!;
    const shout = (event:Event) => setScrollChant((event as CustomEvent<string>).detail);
    el.addEventListener("chant",shout);
    return () => el.removeEventListener("chant",shout);
  }, []);
  const call = chant || scrollChant;
  return <section ref={section} className="lineup departments" id="teams">
    <div className="supporter">
      <h2 className="display">Find your <br/>side<span>.</span></h2>
      <div className="megaphone" aria-hidden="true">
        {call && <b key={call}>{call}!</b>}
      </div>
    </div>
    <div className="list" onPointerLeave={() => setChant("")} onBlur={() => setChant("")}>
      {departments.map(d => <Link href={"/teams/"+d.slug} key={d.slug}
        onPointerEnter={() => setChant(d.shortName)} onFocus={() => setChant(d.shortName)}>
        <strong>{d.shortName}</strong><span>{d.name}</span><Arrow angle={-45}/>
      </Link>)}
    </div>
  </section>;
}

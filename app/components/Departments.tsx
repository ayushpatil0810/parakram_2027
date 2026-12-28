"use client";

import { useState } from "react";
import { departments } from "../data/departments";
import { Arrow } from "./Graphics";
import Link from "./MatchLink";

export default function Departments() {
  const [chant, setChant] = useState("");
  return <section className="lineup departments" id="teams">
    <div className="supporter">
      <h2 className="display">Find your <br/>side<span>.</span></h2>
      <div className="megaphone" aria-hidden="true">
        {chant && <b key={chant}>{chant}!</b>}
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

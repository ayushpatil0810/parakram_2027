"use client";

import { useState } from "react";
import Link from "next/link";
import { sports, type Sport } from "../data/sports";
import { Arrow, Spark } from "./Graphics";
import Sticker from "./Sticker";

export function format(sport: Sport) {
  if (sport.isTeamSport) return sport.teamSize + " a side";
  return sport.teamSize === 1 ? "Individual" : "Singles & doubles";
}

export default function SportsIndex() {
  const [focus, setFocus] = useState(0);
  const [shuffling, shuffle] = useState(false);
  const [hover, setHover] = useState<string>();
  function draw() {
    const next = (focus + 1 + Math.floor(Math.random() * (sports.length - 1))) % sports.length;
    setFocus(next);
    shuffle(true);
  }

  return <section className="lineup" id="sports" aria-label="Sports directory">
    <div>
        <h1 className="display">Pick your <br/>sport<span>.</span></h1>
        <Sticker slug={hover ?? sports[focus].slug}/>
      <button className="action" onClick={draw}><Spark/> Surprise me</button>
      {shuffling && <Link className="pick" href={"/sports/"+sports[focus].slug} aria-live="polite">
        Try {sports[focus].name} <Arrow angle={-45}/>
      </Link>}
    </div>
      <div className="list" onMouseLeave={() => setHover(undefined)}>
        {sports.map((s,i) => <Link key={s.slug} href={"/sports/"+s.slug} className={shuffling && i === focus ? "chosen" : ""}
          onMouseEnter={() => setHover(s.slug)} onFocus={() => setHover(s.slug)} onBlur={() => setHover(undefined)}>
        <strong>{s.name}</strong><span>{format(s)}</span><Arrow angle={-45}/>
      </Link>)}
    </div>
  </section>;
}

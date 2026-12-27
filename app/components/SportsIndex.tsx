"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/app/components/MatchLink";
import { sports, type Sport } from "../data/sports";
import { Arrow, Spark } from "./Graphics";
import Sticker from "./Sticker";
import { burst, PaperShower, reducedMotion } from "./FieldEffects";

function format(sport: Sport) {
  if (sport.isTeamSport) return sport.teamSize + " a side";
  return sport.teamSize === 1 ? "Individual" : "Singles & doubles";
}

export default function SportsIndex() {
  const [pick, setPick] = useState<number>();
  const [rolling, setRolling] = useState<number>();
  const [hover, setHover] = useState<string>();
  const timer = useRef(0);
  const field = useRef<HTMLElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  function draw() {
    clearTimeout(timer.current);
    const next = pick === undefined ? Math.floor(Math.random() * sports.length)
      : (pick + 1 + Math.floor(Math.random() * (sports.length - 1))) % sports.length;

    function land() {
      setRolling(undefined);
      setPick(next);
      const decal = field.current?.querySelector<HTMLElement>(".decal");
      if (decal) burst(decal);
    }
    if (reducedMotion()) return land();

    // Decelerate through one lap. Only the final pick is announced.
    function advance(remaining: number) {
      if (remaining === 0) return land();
      setRolling((next + sports.length - remaining) % sports.length);
      timer.current = window.setTimeout(() => advance(remaining - 1), 48 + 130 / remaining);
    }
    advance(sports.length);
  }

  const selected = rolling ?? pick;
  const displayed = rolling === undefined && hover ? hover : sports[selected ?? 0].slug;
  return <section className="lineup" id="sports" aria-label="Sports directory" ref={field} data-field="">
    <div>
      <h1 className="display">Pick your <br/>sport<span>.</span></h1>
      <Sticker slug={displayed}/>
      <button className="action" onClick={draw}><Spark/> Surprise me</button>
      <div aria-live="polite">
        {pick !== undefined && rolling === undefined &&
          <Link className="pick" href={"/sports/"+sports[pick].slug}>Try {sports[pick].name} <Arrow angle={-45}/></Link>}
      </div>
    </div>
    <div className="list" onMouseLeave={() => setHover(undefined)}>
      {sports.map((s,i) => <Link key={s.slug} href={"/sports/"+s.slug} className={i === selected ? "chosen" : ""}
        onMouseEnter={() => setHover(s.slug)} onFocus={() => setHover(s.slug)} onBlur={() => setHover(undefined)}>
        <strong>{s.name}</strong><span>{format(s)}</span><Arrow angle={-45}/>
      </Link>)}
    </div>
    <PaperShower/>
  </section>;
}

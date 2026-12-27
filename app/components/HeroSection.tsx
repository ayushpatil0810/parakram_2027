"use client";

import Image from "next/image";
import Link from "@/app/components/MatchLink";
import { useRef, useState } from "react";
import { sports } from "../data/sports";
import { Arrow, Masthead, Spark, Year } from "./Graphics";
import Navigation from "./Navigation";
import KeepUp from "./KeepUp";
import Badge from "./Badge";
import { PaperShower, PenTrail, reducedMotion } from "./FieldEffects";

const posters = [
  { id: "dunk", name: "Basketball", alt: "A basketball player in the number 27 jersey leaps for a dunk" },
  { id: "smash", name: "Badminton", alt: "A badminton player winds up for a smash" },
  { id: "six", name: "Cricket", alt: "A batter hits a six" },
];

function Athlete({index, live}: {index:number; live:boolean}) {
  const {id,alt}=posters[index];
  const src = "/posters/" + id + ".webp";
  return <div className={"player " + id}>
    <div aria-hidden="true" className="underprint" style={{maskImage:"url("+src+")"}}/>
    <Image alt={alt} width={1024} height={1536} unoptimized preload={index === 0} loading={index ? "eager" : undefined} src={src}/>
    <svg viewBox="0 0 110 90" className="impact" aria-hidden="true" fill="currentColor">
      <path d="M72 62 27 11 15 23ZM53 78 3 53 0 69ZM92 49 90 0 107 4Z"/>
    </svg>
    {index===0 && live && <KeepUp/>}
    <svg className="swish" aria-hidden="true" viewBox="0 0 590 240" fill="currentColor">
      <path d="M153 214C443 158 630 8 512 27C471 32 404 58 370 72C532 -11 593 2 548 56C492 122 277 203 153 214Z"/>
      <path d="M308 182C426 136 543 80 578 28C564 79 420 150 308 182Z"/>
    </svg>
  </div>;
}

export default function HeroSection() {
  const [{index,previous,direction}, setPoster] = useState({index:0,previous:-1,direction:0});
  const [paused, pause] = useState(false);
  const down = useRef<{x:number;y:number}|null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const active = posters[index];
  function move(step:number) {
    const animate=!reducedMotion();
    setPoster(p=>({index:(p.index+step+posters.length)%posters.length, previous:animate?p.index:-1, direction:step}));
  }

  return <section className="opener" aria-label="Festival posters">
    <div className="poster" data-field="" ref={stage} data-direction={direction}
      onPointerMove={e => {
        if (e.pointerType !== "mouse" || reducedMotion()) return;
        const el = e.currentTarget;
        el.style.setProperty("--dx", (e.clientX / window.innerWidth - .5) * 38 + "px");
        el.style.setProperty("--dy", (e.clientY / window.innerHeight - .5) * 19 + "px");
      }}
      onPointerLeave={() => {
        stage.current?.style.removeProperty("--dx");
        stage.current?.style.removeProperty("--dy");
      }}
      onTouchStart={e => {
        const touch = e.touches[0];
        down.current = (e.target as Element).closest("button,dialog,a") ? null : {x:touch.clientX,y:touch.clientY};
      }}
      onTouchEnd={e => {
        if (!down.current) return;
        const x = e.changedTouches[0].clientX - down.current.x;
        const y = e.changedTouches[0].clientY - down.current.y;
        if (Math.abs(x)>55 && Math.abs(x)>Math.abs(y)) move(x>0?-1:1);
        down.current=null;
      }}>
      <Navigation/>
      <h1 className="sr-only">Parakram 2027</h1>
      {[previous,index].filter(i=>i>=0).map(i=>
        <div key={posters[i].id} data-scene={posters[i].id} aria-hidden={i!==index}
          className={"scene " + (i===index ? "current" : "leaving")}
          onAnimationEnd={e=>{
            if(e.target===e.currentTarget && i===previous) setPoster(p=>({...p,previous:-1}));
          }}>
          <Image className="sky" alt="" src="/posters/sky.webp" fill unoptimized preload />
          <div className="title-block"><Masthead/><Year/></div>
          <Athlete index={i} live={i===index}/>
        </div>
      )}
      <PenTrail/>
      <Badge/>
      <PaperShower/>
      <div className="poster-copy">
        <h2>Inter-Department<br/>Sports Fest</h2>
        <p><svg aria-hidden="true" viewBox="0 0 24 24" width="18" fill="currentColor"><path fillRule="evenodd" d="M12 23S3 14 3 10a9 9 0 1 1 18 0c0 4-9 13-9 13Zm0-9a4 4 0 1 0 0-8 4 4 0 0 0 0 8"/></svg> DIT Pimpri, Pune</p>
        <Link href="/sports" className="action">Explore sports <Arrow angle={-45}/></Link>
      </div>
      <div className="switcher" role="group" aria-label="Change athlete" onKeyDown={e => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}>
        <button className="round" aria-label="Previous poster" onClick={() => move(-1)}><Arrow angle={180}/></button>
        <span aria-live="polite"><span className="sr-only">{active.name} poster </span><b key={index}>0{index+1}</b><i/>03</span>
        <button className="round" aria-label="Next poster" onClick={() => move(1)}><Arrow/></button>
      </div>
    </div>
    <div className="tape" data-paused={paused}>
      <div className="tape-track">
        {[0, 1, 2, 3].map(i => <div key={i} aria-hidden={i > 0}>{sports.map(s =>
          <Link tabIndex={i ? -1 : 0} key={s.slug} href={"/sports/" + s.slug}><Spark/>{s.name}</Link>
        )}</div>)}
      </div>
      <button onClick={() => pause(!paused)} aria-label={paused ? "Play sports ticker" : "Pause sports ticker"}>
        <svg width="14" height="14" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d={paused ? "M1 0v12l10-6Z" : "M1 0h4v12H1ZM7 0h4v12H7Z"}/></svg>
      </button>
    </div>
  </section>;
}

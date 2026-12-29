"use client";

import Image from "next/image";
import Link from "@/app/components/MatchLink";
import { useEffect, useRef, useState } from "react";
import "./poster-reel.css";
import Sticker from "./Sticker";
import "./match-tickets.css";
import { sports } from "../data/sports";
import { Arrow, Masthead, Year } from "./Graphics";
import Navigation from "./Navigation";
import { PenTrail, reducedMotion } from "./FieldEffects";

const posters = [
  { id: "six", name: "Cricket", alt: "A batter hits a six" },
  { id: "raid", name: "Kabaddi", alt: "A kabaddi raider reaches for the line as a defender grabs his ankle" },
  { id: "pull", name: "Tug of War", alt: "Three players on the girls’ tug-of-war team pull together" },
];

function Athlete({index}: {index:number}) {
  const {id,alt}=posters[index];
  const src = "/posters/" + id + ".webp";
  return <div className={"player " + id}>
    <div aria-hidden="true" className="underprint" style={{maskImage:"url("+src+")"}}/>
    <Image alt={alt} width={1024} height={1536} unoptimized preload={index === 0} loading={index ? "eager" : undefined} src={src}/>
    <svg viewBox="0 0 110 90" className="impact" aria-hidden="true" fill="currentColor">
      <path d="M72 62 27 11 15 23ZM53 78 3 53 0 69ZM92 49 90 0 107 4Z"/>
    </svg>
    <svg className="swish" aria-hidden="true" viewBox="0 0 590 240" fill="currentColor">
      <path d="M153 214C443 158 630 8 512 27C471 32 404 58 370 72C532 -11 593 2 548 56C492 122 277 203 153 214Z"/>
      <path d="M308 182C426 136 543 80 578 28C564 79 420 150 308 182Z"/>
    </svg>
  </div>;
}

const panels = [
  { id: "dunk", name: "Basketball" },
  { id: "kick", name: "Football" },
  { id: "smash", name: "Badminton" },
];

function ThreeWayCut() {
  return <div className="cut" aria-hidden="true">
    {panels.map(({id,name}) => <div className={"panel "+id} key={id}>
      <Image alt="" src={"/posters/"+id+".webp"} width={1024} height={1536} loading="eager" fetchPriority="low" unoptimized/>
      <strong>{name}</strong>
    </div>)}
  </div>;
}

function Tickets({featured}: {featured:string}) {
  return <nav className="tickets" aria-label="Sports tickets" data-lenis-prevent-horizontal="">
    {sports.map((sport,i) => <Link key={sport.slug} href={"/sports/"+sport.slug}
      aria-label={sport.name} className="ticket" data-featured={sport.name===featured}>
      <div className="stock">
        <div className="ticket-title">
          <small aria-hidden="true">{String(i+1).padStart(2,"0")}</small>
          <strong>{sport.name}</strong>
        </div>
        <div className="ticket-art">
          <Sticker slug={sport.slug}/>
          <Arrow angle={-45}/>
        </div>
        <div aria-hidden="true" className="stub">PKM &rsquo;27<i/></div>
      </div>
    </Link>)}
  </nav>;
}

export default function HeroSection() {
  const [{index,previous,direction,transition}, setPoster] = useState({
    index:0,previous:-1,direction:0,transition:"idle"
  });
  const [stopped, stop] = useState(false);
  const [visible, setVisible] = useState(false);
  const down = useRef<{x:number;y:number}|null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const active = posters[index];
  const playing = visible && !stopped;

  useEffect(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .45;
      update();
    }, {threshold:.45});
    observer.observe(stage.current!);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => {
      if (motion.matches) setPoster(p=>({...p,previous:-1,transition:"idle"}));
    };
    motion.addEventListener("change",settle);
    document.addEventListener("visibilitychange",update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change",settle);
      document.removeEventListener("visibilitychange",update);
    };
  }, []);

  function move(step:number, automatic=false) {
    if (!step) return;
    const animate=!reducedMotion();
    setPoster(p=>{
      const next=(p.index+step+posters.length)%posters.length;
      // Select one entrance. Cleaning up the outgoing scene must never start another.
      const transition = !animate ? "idle"
        : automatic && p.index===0 ? "panels"
        : step>0 && posters[next].id==="pull" ? "rope" : "tear";
      return {index:next,previous:animate?p.index:-1,direction:Math.sign(step),transition};
    });
  }

  return <section className="opener" aria-label="Festival posters">
    <div className="opening-print">
    <div className="poster" ref={stage} data-direction={direction} data-transition={transition}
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
            if(e.target!==e.currentTarget || i!==previous) return;
            setPoster(p=>p.previous===i && p.index===index ? {...p,previous:-1,transition:"idle"} : p);
          }}>
          <Image className="sky" alt="" src="/posters/sky.webp" fill unoptimized preload />
          <div className="title-block"><Masthead/><Year/></div>
          <Athlete index={i}/>
        </div>
      )}
      <ThreeWayCut/>
      <canvas className="floodlights" aria-hidden="true"/>
      <PenTrail/>
      <div className="poster-copy">
        <h2>Inter-Department<br/>Sports Fest</h2>
        <p><svg aria-hidden="true" viewBox="0 0 24 24" width="18" fill="currentColor"><path fillRule="evenodd" d="M12 23S3 14 3 10a9 9 0 1 1 18 0c0 4-9 13-9 13Zm0-9a4 4 0 1 0 0-8 4 4 0 0 0 0 8"/></svg> DIT Pimpri, Pune</p>
        <Link href="/sports" className="action">Explore sports <Arrow angle={-45}/></Link>
      </div>
      <div className="reel" role="group" aria-label="Featured sports" data-playing={playing} onKeyDown={e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}>
        <div className="frames">
          <span aria-live={stopped ? "polite" : "off"}>{active.name}</span>
          {posters.map(({id,name},i) =>
            <button key={id} aria-label={"Show "+name} aria-pressed={i===index} onClick={()=>move(i-index)}>
              <i>{i===index && <b onAnimationEnd={()=>move(1,true)}/>}</i>
            </button>)}
        </div>
        <button className="round playback" aria-label={stopped ? "Play posters" : "Pause posters"} onClick={()=>stop(!stopped)}>
          <svg width="18" height="18" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d={stopped ? "M2 0v12l10-6Z" : "M1 0h4v12H1ZM7 0h4v12H7Z"}/>
          </svg>
        </button>
        <button className="round still-next" aria-label="Next poster" onClick={()=>move(1)}><Arrow/></button>
      </div>
    </div>
    <Tickets featured={active.name}/>
    </div>
  </section>;
}

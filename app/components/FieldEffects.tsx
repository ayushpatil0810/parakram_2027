"use client";

import { useEffect, useRef } from "react";

export function reducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type Point = {x: number; y: number; t: number};

// A tapered pair of ink strokes, redrawn only until the last sample dries.
export function PenTrail() {
  const ink = useRef<SVGPathElement>(null);
  useEffect(() => {
    const path = ink.current!;
    const field = path.closest(".poster")!;
    const points: Point[] = [];
    let frame = 0;
    function draw(time: number) {
      while (points.length && time - points[0].t > 240) points.shift();
      const left = [], right = [];
      for (const [i, p] of points.entries()) {
        const first = points[Math.max(0, i-1)];
        const last = points[Math.min(points.length-1, i+1)];
        const dx = last.x-first.x, dy = last.y-first.y;
        const length = Math.hypot(dx,dy) || 1;
        const pressure = Math.min(6, length * .22) * (1-(time-p.t)/240);
        const u = -dy / length * pressure;
        const v = dx / length * pressure;
        left.push([p.x+u,p.y+v]);
        right.push([p.x-u,p.y-v]);
      }
      path.setAttribute("d", points.length > 1 ? "M" + left.concat(right.reverse()).join("L") + "Z" : "");
      frame = points.length ? requestAnimationFrame(draw) : 0;
    }
    function sample(event: Event) {
      const e = event as PointerEvent;
      if (e.pointerType !== "mouse" || reducedMotion()) return;
      const box = field.getBoundingClientRect();
      points.push({x:e.clientX-box.x, y:e.clientY-box.y, t:performance.now()});
      if (!frame) frame = requestAnimationFrame(draw);
    }
    field.addEventListener("pointermove",sample);
    return () => {
      field.removeEventListener("pointermove",sample);
      cancelAnimationFrame(frame);
    };
  },[]);
  return <svg aria-hidden="true" className="pen-trail">
    <path ref={ink} id="ink-path" fill="currentColor"/>
    <use href="#ink-path" y="9" fill="none" stroke="currentColor" strokeWidth=".8"/>
  </svg>;
}

// A short-lived paper shower. Canvas coordinates are local to the containing scene.
export function PaperShower({ onEntry = false }: {onEntry?: boolean}) {
  const sheet = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = sheet.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const stage = canvas.parentElement!;
    const colours = ["#d1ff22","#ff591b","#fffbea","#1338eb"];
    let frame = 0;
    function fire(e?: Event) {
      if (reducedMotion()) return;
      const {width:w,height:h} = canvas.getBoundingClientRect();
      const origin = (e as CustomEvent<{x:number;y:number}>)?.detail;
      canvas.width = w;
      canvas.height = h;
      cancelAnimationFrame(frame);
      const pieces = Array.from({length: w > 800 ? 105 : 64},(_,i) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.4+Math.random()) * Math.min(800,w);
        return {
          x: origin?.x ?? Math.random()*w, y: origin?.y ?? -Math.random()*h*.55,
          vx: Math.cos(angle)*speed*(origin ? 1 : .22),
          vy: origin ? Math.sin(angle)*speed - 280 : 120+Math.random()*360,
          shade: colours[i%4], size: 4+Math.random()*9, phase: angle, spin: Math.random()*16-8,
        };
      });
      const start = performance.now();
      let prev = start;
      function paint(now: number) {
        const dt = Math.min(.05,(now-prev)/1000);
        const t = (now-start)/1000;
        prev = now;
        ctx!.clearRect(0,0,w,h);
        if (t>3) return;
        ctx!.globalAlpha = Math.min(1,3-t);
        for (const p of pieces) {
          p.vx *= Math.exp(-2*dt);
          p.vy += (950-2.8*p.vy)*dt;
          p.phase += p.spin*dt;
          p.x += (p.vx+Math.cos(p.phase)*70)*dt;
          p.y += p.vy*dt;
          ctx!.save();
          ctx!.translate(p.x,p.y);
          ctx!.rotate(p.phase);
          ctx!.fillStyle=p.shade;
          ctx!.fillRect(-p.size/2,0,p.size,1.85*p.size*Math.sin(p.phase*2));
          ctx!.restore();
        }
        frame = requestAnimationFrame(paint);
      }
      frame = requestAnimationFrame(paint);
    }
    stage.addEventListener("shower",fire);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .43) {
        fire();
        observer.disconnect();
      }
    },{threshold:.43});
    if (onEntry) observer.observe(stage);
    return () => {
      stage.removeEventListener("shower",fire);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  },[onEntry]);
  return <canvas className="shower" aria-hidden="true" ref={sheet}/>;
}

export function burst(target: HTMLElement) {
  const stage = target.closest<HTMLElement>("[data-field]");
  if (!stage) return;
  const box = target.getBoundingClientRect();
  const field = stage.getBoundingClientRect();
  stage.dispatchEvent(new CustomEvent("shower", {detail:{
    x: box.x + box.width/2 - field.x, y: box.y + box.height/2 - field.y
  }}));
}


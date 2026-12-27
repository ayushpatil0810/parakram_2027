"use client";

import { useEffect, useRef } from "react";
import { burst, reducedMotion } from "./FieldEffects";

// Flick the sticker against the edges of the poster. The spring puts it back
// in its original layout slot, including after a resize.
export default function Badge() {
  const badge = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = badge.current!;
    const field = el.parentElement!;
    let x=0, y=0, vx=0, vy=0, frame=0, angle=0, time=0;
    let active: number | null = null;
    let moved = false;
    const paint = () => {
      el.style.transform = "translate3d("+x+"px,"+y+"px,0) rotate("+angle+"deg)";
    };
    function release() {
      if (active === null) return;
      active=null;
      if (moved) burst(el);
      const left = -el.offsetLeft, top = -el.offsetTop;
      const right = field.clientWidth+left-el.offsetWidth;
      const bottom = field.clientHeight+top-el.offsetHeight;
      time=performance.now();
      function step(now:number) {
        const dt = Math.max(0,Math.min(.032,(now-time)/1000));
        time=now;
        vx -= (42*x + 7*vx)*dt;
        vy -= (42*y + 7*vy)*dt;
        x += vx*dt;
        y += vy*dt;
        if (x<left || x>right) vx *= -.65;
        if (y<top || y>bottom) vy *= -.65;
        x = Math.max(left,Math.min(right,x));
        y = Math.max(top,Math.min(bottom,y));
        angle = x*.17;
        if (Math.abs(x)+Math.abs(y)+Math.abs(vx)+Math.abs(vy)>.8) {
          frame=requestAnimationFrame(step);
        } else { x=y=vx=vy=angle=0; }
        paint();
      }
      frame=requestAnimationFrame(step);
    }
    let lastX=0,lastY=0;
    function grab(e:PointerEvent) {
      if (!e.isPrimary || e.button || reducedMotion()) return;
      cancelAnimationFrame(frame);
      el.setPointerCapture(e.pointerId);
      active=e.pointerId;
      moved=false;
      vx=vy=0;
      lastX=e.clientX;
      lastY=e.clientY;
      time=e.timeStamp;
    }
    function drag(e:PointerEvent) {
      if (active!==e.pointerId) return;
      const dx=e.clientX-lastX,dy=e.clientY-lastY;
      const dt=Math.max(8,e.timeStamp-time)/1000;
      x+=dx;
      y+=dy;
      if(Math.hypot(x,y)>5) moved=true;
      vx=Math.max(-3200,Math.min(3200,dx/dt));
      vy=Math.max(-3200,Math.min(3200,dy/dt));
      angle=x*.17;
      lastX=e.clientX;
      lastY=e.clientY;
      time=e.timeStamp;
      paint();
    }
    function pop(e: MouseEvent) {
      if ((moved && e.detail) || reducedMotion()) return;
      burst(el);
      el.firstElementChild?.animate([{transform:"rotate(-12deg)"},{transform:"rotate(348deg)"}],
        {duration:780,easing:"cubic-bezier(.17,.87,.24,1)"});
    }
    el.addEventListener("pointerdown",grab);
    el.addEventListener("pointermove",drag);
    el.addEventListener("lostpointercapture",release);
    el.addEventListener("click",pop);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown",grab);
      el.removeEventListener("pointermove",drag);
      el.removeEventListener("lostpointercapture",release);
      el.removeEventListener("click",pop);
    };
  },[]);
  return <button ref={badge} className="badge" aria-label="Throw confetti" title="Flick me!">
    <svg viewBox="0 0 132 132" aria-hidden="true">
      <circle cx="66" cy="66" r="64" fill="#fffbea"/>
      <circle cx="66" cy="66" r="60" fill="#ff601f" stroke="#100f10" strokeWidth="2.5"/>
      <g className="seal-type" fill="#100f10">
        <defs><path id="ring" d="M66 111a45 45 0 1 1 0-90 45 45 0 1 1 0 90"/></defs>
        <text fontSize="11" textAnchor="middle" letterSpacing="1.3"><textPath href="#ring" startOffset="50%" textLength="277">PARAKRAM  ·  KHEL DIL SE  ·  PARAKRAM  ·  KHEL DIL SE  ·  </textPath></text>
      </g>
      <g fill="#100f10" transform="rotate(-14 66 66)">
        <path d="M30 67q33 22 73-1C88 120 43 111 30 67"/>
        <path d="M53 91q10-10 15-4 5-6 17-2-16 22-32 6" fill="#ff601f"/>
        <path d="M48 37h13l-8 13h10L44 70l4-14h-9ZM78 37h13l-9 13h10L73 70l4-14h-9Z"/>
        <path d="M26 73l8-12M98 61l9 10" fill="none" stroke="#100f10" strokeWidth="4"/>
      </g>
    </svg>
  </button>;
}

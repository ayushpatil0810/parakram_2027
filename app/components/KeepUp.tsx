"use client";

import { Cross } from "./Graphics";
import { useEffect, useRef, useState } from "react";

// A small arcade game hidden in the basketball on the first poster.
export default function KeepUp() {
  const modal = useRef<HTMLDialogElement>(null);
  const court = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLButtonElement>(null);
  const run = useRef(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [over, setOver] = useState(false);
  const body = useRef({ x: .5, y: .45, vx: 0, vy: 0 });

  function stop() {
    cancelAnimationFrame(run.current);
    run.current = 0;
  }
  useEffect(() => stop, []);

  function reset() {
    stop();
    setOver(false);
    setScore(0);
    body.current = { x: .5, y: .45, vx: 0, vy: 0 };
    if (ball.current) ball.current.style.translate = "0 0";
  }

  function bounce() {
    const p = body.current;
    p.vy = -Math.min(1.6, Math.sqrt(4.5 * Math.max(.08, p.y - .025)));
    p.vx = (p.x < .5 ? 1 : -1) * (.32 + Math.random() * .36);
    const next = score + 1;
    setScore(next);
    if (next > best) {
      setBest(next);
      try { localStorage.setItem("pk27-streak", String(next)); } catch { /* Session only */ }
    }
    if (run.current) return;
    const field = court.current!;
    const target = ball.current!;
    let last = performance.now();
    function step(now: number) {
      const dt = Math.min(.04, (now-last)/1000);
      last = now;
      p.vy += 2.25 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if ((p.x < 0 && p.vx < 0) || (p.x > 1 && p.vx > 0)) p.vx *= -1;
      const x = (field.clientWidth - target.offsetWidth) * (p.x - .5);
      const y = (field.clientHeight - target.offsetHeight) * (p.y - .45);
      target.style.translate = x + "px " + y + "px";
      if (p.y >= 1) {
        stop();
        setOver(true);
        return;
      }
      run.current = requestAnimationFrame(step);
    }
    run.current = requestAnimationFrame(step);
  }

  return <>
    <button className="hotspot" title="Play Keep It Up" aria-label="Play Keep It Up" onClick={() => {
      reset();
      try { setBest(Number(localStorage.getItem("pk27-streak")) || 0); } catch { /* Session only */ }
      modal.current?.showModal();
    }}/>
    <dialog className="arcade" aria-label="Keep it up" ref={modal} onClose={stop}>
      <div className="scoreboard">
        <strong>Keep it up!</strong>
        <span>Score {score} · Best {best}</span>
        <button className="round" aria-label="Close game" onClick={() => modal.current?.close()}><Cross close/></button>
      </div>
      <div className="court" ref={court}>
        <button className="ball" ref={ball} hidden={over} aria-label="Bounce basketball" onClick={bounce}>
          <svg viewBox="0 0 100 100" fill="#ff6327" stroke="black" strokeWidth="4" aria-hidden="true">
            <circle cx="50" cy="50" r="48"/><path d="M2 50h96M50 2v96M20 13q45 37 0 74M80 13q-45 37 0 74" fill="none"/>
          </svg>
        </button>
        {over ? <button className="action" onClick={reset}>Play again</button> :
          !score && <p>Tap the ball to keep it in the air.</p>}
      </div>
    </dialog>
  </>;
}

"use client";

import { useId, useRef, useState, type Ref } from "react";
import Inside from "../components/Inside";
import { Arrow } from "../components/Graphics";
import { burst, PaperShower } from "../components/FieldEffects";

const kits = [
  {name:"Away black", base:"#141519", trim:"#fffbee"},
  {name:"Home blue", base:"#1333d9", trim:"#d4ff27"},
  {name:"Voltage", base:"#d4ff27", trim:"#121417"}
];

export default function Jersey() {
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [kit, choose] = useState(kits[0]);
  const [error, setError] = useState(false);
  const [front, flip] = useState(false);
  const art = useRef<SVGSVGElement>(null);
  const start = useRef<number | null>(null);
  const preview = useRef<HTMLDivElement>(null);

  async function save() {
    setError(false);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1440;
      const ctx = canvas.getContext("2d")!;
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(art.current!));
      await img.decode();
      ctx.drawImage(img, 0, 0, 1200, 1440);
      const link = document.createElement("a");
      link.download = "parakram-jersey.png";
      link.href = canvas.toDataURL();
      link.click();
      if (preview.current) burst(preview.current);
    } catch {
      setError(true);
    }
  }

  return <Inside>
    <div className="studio">
      <div className="preview" data-field="" ref={preview}>
        <div className="hanger" data-front={front}
          onPointerDown={e => {
            if (!e.isPrimary || e.button) return;
            start.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={e => {
            if (start.current === null) return;
            const degrees = Math.max(-115,Math.min(115,(e.clientX-start.current)*.65));
            e.currentTarget.style.setProperty("--turn", degrees+"deg");
          }}
          onPointerUp={e => {
            if (start.current!==null && Math.abs(e.clientX-start.current)>50) flip(f=>!f);
          }}
          onLostPointerCapture={e => {
            start.current=null;
            e.currentTarget.style.removeProperty("--turn");
          }}>
          <Shirt key={"back"+kit.name} art={front ? null : art} {...{kit,name,number}} front={false}/>
          <Shirt key={"front"+kit.name} art={front ? art : null} {...{kit,name,number}} front/>
        </div>
        <button className="action flip" onClick={()=>flip(f=>!f)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 0 1 16-6l2 3m0-7v7h-7M21 12a9 9 0 0 1-16 6l-2-3m0 7v-7h7"/>
          </svg>
          Show {front ? "back" : "front"}
        </button>
        <PaperShower/>
      </div>
      <div className="customize">
        <h1 className="display">Jersey studio</h1>
        <p>Design a fan jersey and download either side. Orders haven’t opened.</p>
        <div className="inputs">
          <label>Back name<input type="text" placeholder="Parakram" maxLength={12} value={name} onChange={e => {flip(false);setName(e.target.value);}}/></label>
          <label>Number<input inputMode="numeric" placeholder="27" value={number} onChange={e => setNumber(e.target.value.replace(/\D/g,"").slice(0,2))}/></label>
        </div>
        <fieldset>
          <legend>Kit colour</legend>
          {kits.map(k => <button key={k.name} onClick={() => choose(k)} title={k.name} aria-label={k.name} aria-pressed={kit === k} style={{background:k.base}}/>)}
        </fieldset>
        <button className="action" onClick={save}>Download jersey <Arrow angle={90}/></button>
        {error && <p role="alert">The image couldn’t be saved. Try taking a screenshot.</p>}
      </div>
    </div>
  </Inside>;
}

function Shirt({kit, name, number, front, art}: {
  kit: typeof kits[number]; name:string; number:string; front:boolean; art:Ref<SVGSVGElement>;
}) {
  const id = useId();
  const tank = id+"tank";
  return <svg ref={art} className={front ? "front" : "back"} viewBox="0 0 400 480" width="400" height="480" role="img" aria-label={kit.name + (front ? " front" : " back")}>
          <defs>
            <pattern id={id+"mesh"} patternUnits="userSpaceOnUse" width="5" height="6">
              <circle cx="2" cy="2" r=".75" fill={kit.trim} opacity=".18"/>
            </pattern>
            <path id={tank} d={"M43 195Q97 149 75 30L144 10Q200 "+(front ? 136 : 58)+" 256 10L325 30Q303 149 357 195L350 452Q200 475 50 452Z"}/>
            <clipPath id={id+"edge"}><use href={"#"+tank}/></clipPath>
          </defs>
          <use href={"#"+tank} fill={kit.base}/>
          <g clipPath={"url(#"+id+"edge)"}>
            <use href={"#"+tank} fill={"url(#"+id+"mesh)"} stroke={kit.trim} strokeWidth="12"/>
            <path d={"M132 11Q200 "+(front ? 160 : 79)+" 268 11M75 450L62 160M325 450L338 160"} fill="none" stroke={kit.trim} strokeWidth="4"/>
            <path d="M80 34Q105 156 54 200M320 34Q295 156 346 200" fill="none" stroke={kit.trim} strokeWidth="3"/>
            <g fill={kit.trim} fontFamily="Arial,sans-serif" fontWeight="900" textAnchor="middle">
              {front ? <>
                <path d="M83 192L317 160V235L83 267Z M83 272L317 240V249L83 281Z"/>
                <text x="200" y="227" fill={kit.base} fontSize="33" transform="rotate(-8 200 210)">PARAKRAM</text>
                <text x="200" y="361" fontSize="97" stroke={kit.trim} strokeWidth="3">{number || "27"}</text>
              </> : <>
                <text x="200" y="127" letterSpacing="2" fontSize={Math.min(32,230/(name.length||8))}>{name.trim().toUpperCase() || "PARAKRAM"}</text>
                <text x="200" y="258" transform="scale(1 1.31)" fontSize="182" stroke={kit.trim} strokeWidth="4">{number || "27"}</text>
              </>}
              <text x="200" y="408" fontSize="13" letterSpacing="3">DIT PIMPRI • 2027</text>
            </g>
          </g>
        </svg>;
}

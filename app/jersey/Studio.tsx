"use client";

import { useEffect, useId, useRef, useState, type Ref } from "react";
import { Account, useFestival } from "../components/Account";
import DepartmentYear from "../components/DepartmentYear";
import Checkout from "./Checkout";
import { defaults, deptName, genders, isOpen, jersey, sizes, type Jersey as Design } from "@/lib/model";
import { departments } from "../data/departments";
import Link from "../components/MatchLink";
import Inside from "../components/Inside";
import { Arrow } from "../components/Graphics";
import { burst, PaperShower } from "../components/FieldEffects";

type Kit = { name: string; base: string; trim: string; accent: string; motif: string };
const neutral: Kit = {
  name: "DIT",
  base: "#141519",
  trim: "#fffbee",
  accent: "#1038dc",
  motif: "M42 388L358 326V343L42 405Z",
};
const kits: Record<string, Kit> = {
  "ai-ds": {
    name: "AI&DS",
    base: "#321788",
    trim: "#fff3dc",
    accent: "#ac64ff",
    motif: "M42 160L200 225L358 160V200L200 265L42 200Z M42 220L200 285L358 220V232L200 297L42 232Z",
  },
  "automation-robotics": {
    name: "A&R",
    base: "#152832",
    trim: "#50f8eb",
    accent: "#22777c",
    motif: "M42 120H100V300H140V462H42Z M358 120H300V300H260V462H358Z",
  },
  civil: {
    name: "CIVIL",
    base: "#972517",
    trim: "#ffebbd",
    accent: "#fe742c",
    motif: "M50 376L200 160L350 376H308L200 220L92 376Z M50 415L200 199L350 415H339L200 215L61 415Z",
  },
  comp: {
    name: "COMP",
    base: "#1038dc",
    trim: "#d4ff27",
    accent: "#031a81",
    motif: "M42 305L358 138V223L42 390Z M42 400L358 233V250L42 417Z",
  },
  electrical: {
    name: "ELEC",
    base: "#ffcf17",
    trim: "#151729",
    accent: "#ff851b",
    motif: "M238 0L81 264L179 245L125 461L325 181L216 207L302 0Z",
  },
  entc: {
    name: "ENTC",
    base: "#005147",
    trim: "#f7ffcb",
    accent: "#079d75",
    motif:
      "M40 180Q120 310 200 180T360 180V235Q280 105 200 235T40 235Z M40 300Q120 430 200 300T360 300V318Q280 188 200 318T40 318Z",
  },
  fy: {
    name: "FY",
    base: "#f2f3ef",
    trim: "#152048",
    accent: "#899eff",
    motif: "M41 167H359V248H41Z M41 258H359V270H41Z M41 280H359V292H41Z",
  },
  it: {
    name: "IT",
    base: "#781143",
    trim: "#fff9eb",
    accent: "#e4397e",
    motif: "M42 0L139 0L358 412V465H286Z M193 0H214L358 257V294Z",
  },
  instrumentation: {
    name: "INST",
    base: "#073451",
    trim: "#8df7ff",
    accent: "#097cae",
    motif: "M42 240H112L142 153L194 307L230 192L258 240H358V264H245L232 244L193 369L142 213L126 264H42Z",
  },
  mech: {
    name: "MECH",
    base: "#17191e",
    trim: "#ffac3e",
    accent: "#74380f",
    motif: "M70 0H105V470H70Z M116 0H130V470H116Z M270 0H284V470H270Z M295 0H330V470H295Z",
  },
};

const empty: Design = {
  name: "",
  print: "",
  number: "",
  size: "M",
  dept: "",
  year: "SE",
  division: "",
  gender: "Female",
  roll: "",
};
export default function Studio({ tracking = false }: { tracking?: boolean }) {
  const { data, refresh, run, busy, error: message, setError: alert } = useFestival();
  const [draft, update] = useState(empty);
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  const order = data?.order;
  const settings = data?.settings ?? defaults;
  const active = order && !editing ? order : draft;
  const { print: name, number } = active;
  const kit = kits[active.dept] ?? neutral;
  const price = order?.price ?? settings.price;
  const canOrder = order
    ? isOpen(settings, "edits")
    : isOpen(settings, "orders") && isOpen(settings, "payments") && !!data?.qrId;
  const panel = useRef<HTMLDivElement>(null);
  function go(index: number) {
    setStep(index);
    alert("");
    requestAnimationFrame(() => {
      panel.current?.scrollIntoView({ block: "start", behavior: "instant" });
      panel.current?.focus({ preventScroll: true });
    });
  }
  useEffect(() => {
    const saved = sessionStorage.getItem("parakram-design");
    if (!saved || tracking) return;
    sessionStorage.removeItem("parakram-design");
    try {
      const restored = jersey.safeParse(JSON.parse(saved));
      if (restored.success)
        queueMicrotask(() => {
          update(restored.data);
          setStep(2);
        });
    } catch {}
  }, [tracking]);
  const field = (key: keyof Design) => ({
    value: draft[key],
    required: true,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      update({ ...draft, [key]: e.target.value }),
  });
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
      img.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(new XMLSerializer().serializeToString(art.current!));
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

  return (
    <Inside>
      <div className="studio" data-compact={!!order || step > 0 || tracking}>
        <div className="preview" data-field="" ref={preview}>
          <span className="pk-price">₹{price}</span>
          <div
            className="hanger"
            data-front={front}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button) return;
              start.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (start.current === null) return;
              const degrees = Math.max(-115, Math.min(115, (e.clientX - start.current) * 0.65));
              e.currentTarget.style.setProperty("--turn", degrees + "deg");
            }}
            onPointerUp={(e) => {
              if (start.current !== null && Math.abs(e.clientX - start.current) > 50) flip((f) => !f);
            }}
            onLostPointerCapture={(e) => {
              start.current = null;
              e.currentTarget.style.removeProperty("--turn");
            }}
          >
            <Shirt
              key={"back" + kit.name}
              art={front ? null : art}
              {...{ kit, name, number }}
              front={false}
            />
            <Shirt key={"front" + kit.name} art={front ? art : null} {...{ kit, name, number }} front />
          </div>
          <button className="action flip" onClick={() => flip((f) => !f)}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 12a9 9 0 0 1 16-6l2 3m0-7v7h-7M21 12a9 9 0 0 1-16 6l-2-3m0 7v-7h7" />
            </svg>
            Show {front ? "back" : "front"}
          </button>
          <PaperShower />
        </div>

        <div className="customize pk-studio" ref={panel} tabIndex={-1}>
          {order && !editing && data ? (
            <Checkout
              {...{ data, refresh, run, busy }}
              edit={() => {
                update(jersey.parse(order));
                setEditing(true);
                go(0);
              }}
            />
          ) : tracking && !editing ? (
            <div>
              <div className="pk-meta">Parakram / 2027</div>
              <h1 className="display">
                My <span>order</span>
              </h1>
              <p>
                {data?.actor
                  ? "No jersey is linked to this account yet."
                  : "Sign in with the personal Gmail you ordered with to see your jersey, payment status and pickup pass."}
              </p>
              <Account data={data} />
              <Link className="text-btn" href="/jersey">
                Design my jersey ↗
              </Link>
            </div>
          ) : (
            <div key={step} className="pk-step">
              <div className="pk-meta">
                <span>DIT Pimpri / ’27</span>
                <span>0{step + 1} — 03</span>
              </div>
              <h1 className="display">
                {step === 0 ? (
                  <>
                    Jersey <span>studio</span>
                  </>
                ) : step === 1 ? (
                  <>
                    Your <span>details</span>
                  </>
                ) : (
                  <>
                    Print <span>check</span>
                  </>
                )}
              </h1>
              {step === 0 ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    go(1);
                  }}
                >
                  <p>On the team or in the stands, this kit is yours. One jersey per student.</p>
                  {data && !canOrder && <span className="pk-closed">Preview only · Orders closed</span>}
                  <label className="kit-branch">
                    Department
                    <select
                      required
                      value={draft.dept}
                      onChange={(e) => {
                        const dept = e.target.value;
                        update({
                          ...draft,
                          dept,
                          year: dept === "fy" ? "FE" : draft.year === "FE" ? "SE" : draft.year,
                        });
                      }}
                    >
                      <option value="">Choose your department</option>
                      {departments.map((d) => (
                        <option key={d.slug} value={d.slug}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="inputs">
                    <label>
                      Back name
                      <input
                        required
                        type="text"
                        pattern=".*[^ ].*"
                        placeholder="Parakram"
                        maxLength={12}
                        value={name}
                        onChange={(e) => {
                          flip(false);
                          update({ ...draft, print: e.target.value.toUpperCase() });
                        }}
                      />
                    </label>
                    <label>
                      Number
                      <input
                        required
                        inputMode="numeric"
                        placeholder="27"
                        value={number}
                        onChange={(e) =>
                          update({ ...draft, number: e.target.value.replace(/\D/g, "").slice(0, 2) })
                        }
                      />
                    </label>
                  </div>
                  <div className="pk-sizes" role="group" aria-label="Jersey size">
                    {sizes.map((s) => (
                      <button
                        type="button"
                        key={s}
                        aria-pressed={draft.size === s}
                        onClick={() => update({ ...draft, size: s })}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="pk-row">
                    <button className="action">
                      Continue <Arrow angle={-45} />
                    </button>
                    <button className="text-btn" type="button" onClick={save}>
                      Download PNG ↓
                    </button>
                  </div>
                </form>
              ) : step === 1 ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const result = jersey.safeParse(draft);
                    if (!result.success) {
                      const err = result.error.issues[0];
                      alert(err.path.join(" ") + " — " + err.message);
                      return;
                    }
                    update(result.data);
                    go(2);
                  }}
                >
                  <p>Use the details on your student ID. Your personal Google account supplies the email.</p>
                  <div className="pk-fields">
                    <label>
                      Full name
                      <input {...field("name")} autoComplete="name" maxLength={80} />
                    </label>
                    <label>
                      Department
                      <input readOnly value={deptName(draft.dept)} />
                    </label>
                    <DepartmentYear
                      dept={draft.dept}
                      year={draft.year}
                      change={(year) => update({ ...draft, year })}
                    />
                    <label>
                      Division
                      <input {...field("division")} maxLength={8} placeholder="A" />
                    </label>
                    <label>
                      Roll number
                      <input {...field("roll")} maxLength={24} />
                    </label>
                    <label>
                      Gender
                      <select {...field("gender")}>
                        {genders.map((y) => (
                          <option key={y}>{y}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="pk-row">
                    <button type="button" className="text-btn" onClick={() => go(0)}>
                      ← Design
                    </button>
                    <button className="action">
                      Review <Arrow angle={-45} />
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p>Check every letter and digit. This is how your jersey will go to print.</p>
                  <div className="pk-stub">
                    <b>
                      {draft.print} / #{draft.number}
                    </b>
                    <span>
                      {kit.name} kit · {draft.size} · ₹{price}
                    </span>
                    <span>
                      {draft.name} · {draft.gender}
                    </span>
                    <span>
                      {deptName(draft.dept)} · {draft.year} {draft.division} / {draft.roll}
                    </span>
                  </div>
                  <Account
                    data={data}
                    before={() => sessionStorage.setItem("parakram-design", JSON.stringify(draft))}
                  />
                  {data && !canOrder && (
                    <p>
                      {editing
                        ? "Editing is closed."
                        : "Orders are closed. You can still download your design."}
                    </p>
                  )}
                  {canOrder && data?.actor && (
                    <button
                      className="action"
                      disabled={busy}
                      onClick={async () => {
                        if (await run({ action: "order", price, version: order?.version, data: draft })) {
                          setEditing(false);
                          go(0);
                          if (preview.current) burst(preview.current);
                        }
                      }}
                    >
                      {busy ? "Saving…" : editing ? "Save changes" : "Place order · ₹" + price}{" "}
                      <Arrow angle={-45} />
                    </button>
                  )}
                  <button className="text-btn" onClick={() => go(1)}>
                    ← Change details
                  </button>
                </>
              )}
              {editing && (
                <button
                  className="text-btn"
                  onClick={() => {
                    setEditing(false);
                    go(0);
                  }}
                >
                  Cancel changes
                </button>
              )}
            </div>
          )}
          {error && <p role="alert">The image couldn’t be saved. Try taking a screenshot.</p>}
          {message && (
            <div role="alert">
              {message}{" "}
              <button className="text-btn" onClick={refresh}>
                Refresh
              </button>
            </div>
          )}
        </div>
      </div>
    </Inside>
  );
}

function Shirt({
  kit,
  name,
  number,
  front,
  art,
}: {
  kit: Kit;
  name: string;
  number: string;
  front: boolean;
  art: Ref<SVGSVGElement>;
}) {
  const id = useId();
  const tank = id + "tank";
  return (
    <svg
      ref={art}
      className={front ? "front" : "back"}
      viewBox="0 0 400 480"
      width="400"
      height="480"
      role="img"
      aria-label={kit.name + (front ? " front" : " back")}
    >
      <defs>
        <pattern id={id + "mesh"} patternUnits="userSpaceOnUse" width="5" height="6">
          <circle cx="2" cy="2" r=".75" fill={kit.trim} opacity=".18" />
        </pattern>
        <path
          id={tank}
          d={
            "M43 195Q97 149 75 30L144 10Q200 " +
            (front ? 136 : 58) +
            " 256 10L325 30Q303 149 357 195L350 452Q200 475 50 452Z"
          }
        />
        <clipPath id={id + "edge"}>
          <use href={"#" + tank} />
        </clipPath>
      </defs>
      <use href={"#" + tank} fill={kit.base} />
      <g clipPath={"url(#" + id + "edge)"}>
        <path fill={kit.accent} d={kit.motif} opacity=".78" />
        <use href={"#" + tank} fill={"url(#" + id + "mesh)"} stroke={kit.trim} strokeWidth="12" />
        <path
          d={"M132 11Q200 " + (front ? 160 : 79) + " 268 11M75 450L62 160M325 450L338 160"}
          fill="none"
          stroke={kit.trim}
          strokeWidth="4"
        />
        <path
          d="M80 34Q105 156 54 200M320 34Q295 156 346 200"
          fill="none"
          stroke={kit.trim}
          strokeWidth="3"
        />
        <g fill={kit.trim} fontFamily="Arial,sans-serif" fontWeight="900" textAnchor="middle">
          {front ? (
            <>
              <path d="M83 192L317 160V235L83 267Z M83 272L317 240V249L83 281Z" />
              <text x="200" y="227" fill={kit.base} fontSize="33" transform="rotate(-8 200 210)">
                PARAKRAM
              </text>
              <text x="200" y="361" fontSize="97" stroke={kit.trim} strokeWidth="3">
                {number || "27"}
              </text>
            </>
          ) : (
            <>
              <text x="200" y="127" letterSpacing="2" fontSize={Math.min(32, 230 / (name.length || 8))}>
                {name.trim().toUpperCase() || "PARAKRAM"}
              </text>
              <text
                x="200"
                y="258"
                transform="scale(1 1.31)"
                fontSize="182"
                stroke={kit.trim}
                strokeWidth="4"
              >
                {number || "27"}
              </text>
            </>
          )}
          <text x="200" y="408" fontSize="13" letterSpacing="3">
            {kit.name} • PARAKRAM 27
          </text>
        </g>
      </g>
    </svg>
  );
}

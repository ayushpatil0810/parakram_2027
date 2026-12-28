"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  IndianRupee,
  PackageCheck,
  Activity,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  Menu,
  Moon,
  RefreshCw,
  Settings2,
  Shirt,
  Sun,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { Account, useFestival } from "../components/Account";
import { Crest } from "../components/Graphics";
import { departments } from "../data/departments";
import { sports } from "../data/sports";
import { deptName, paid, sizes, stages, type Workspace } from "@/lib/model";
import { Access, Controls } from "./Controls";
import { Players, Teams } from "./Rosters";
import Orders from "./Orders";
import { Downloads, Pages, type Props } from "./shared";
import "./desk.css";

const links = [
  { name: "Overview", icon: LayoutDashboard, detail: "Orders and participation across the festival." },
  { name: "Orders", icon: Shirt, detail: "Review payments, export the bulk order and record pickups." },
  { name: "Players", icon: Users, detail: "Manage player details and team memberships." },
  { name: "Teams", icon: ClipboardList, detail: "Build rosters and track team submissions." },
  { name: "Coordinators", icon: UserCog, detail: "Assign or remove access by department." },
  { name: "Settings", icon: Settings2, detail: "Manage payments, deadlines and team rules." },
  {
    name: "Activity",
    icon: Activity,
    detail: "Latest 200 actions. Export the complete log for full details.",
  },
] as const;
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("desk-theme", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("desk-theme", onChange);
  };
}
function prefersDark() {
  const saved = localStorage.getItem("pk-admin-theme");
  return saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
}
function Brand() {
  return (
    <div className="desk-brand">
      <span>
        <Crest />
      </span>
      <div>
        Parakram 2027<small>DIT Pimpri</small>
      </div>
    </div>
  );
}
export default function Admin() {
  const { data, busy, refresh, error, run, setError } = useFestival(true);
  const [current, select] = useState(0);
  const [message, notify] = useState("");
  const [dept, filter] = useState("");
  const [loading, setLoading] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const dark = useSyncExternalStore(subscribe, prefersDark, () => false);
  const admin = data?.actor?.role === "admin";
  const allowed = departments.filter((d) => admin || data?.actor?.depts.includes(d.slug));
  const permitted = data && "orders" in data;
  const index = !admin && current > 3 ? 0 : current;
  const tab = links[index].name;
  function reset() {
    notify("");
    setError("");
  }
  function go(i: number) {
    menu.current?.close();
    select(i);
    reset();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const props: Props = {
    busy,
    admin,
    allowed,
    dept,
    data: data as Workspace,
    run: async (cmd, note = "Saved") => {
      reset();
      const ok = await run(cmd);
      if (ok) notify(note);
      return ok;
    },
  };
  const theme = (
    <button
      type="button"
      className="theme-switch"
      role="switch"
      aria-label="Dark mode"
      aria-checked={dark}
      onClick={() => {
        localStorage.setItem("pk-admin-theme", dark ? "light" : "dark");
        window.dispatchEvent(new Event("desk-theme"));
      }}
    >
      {dark ? <Sun /> : <Moon />}Dark mode
      <span aria-hidden="true" />
    </button>
  );
  const sidebar = permitted && (
    <>
      <div className="side-head">
        <Brand />
        <button className="mobile-trigger" aria-label="Close menu" onClick={() => menu.current?.close()}>
          <X />
        </button>
      </div>
      <nav aria-label="Staff workspace">
        {links.slice(0, admin ? 7 : 4).map(({ name, icon: Icon }, i) => (
          <div key={name}>
            {(i === 0 || i === 4) && <h2>{i === 0 ? "Workspace" : "Administration"}</h2>}
            <button aria-current={tab === name ? "page" : undefined} onClick={() => go(i)}>
              <Icon />
              {name}
            </button>
          </div>
        ))}
      </nav>
      <div className="side-lower">
        {theme}
        <Link href="/">
          <ArrowUpRight />
          Public website
        </Link>
        <div className="side-user">
          <b>{admin ? "Administrator" : "Coordinator"}</b>
          <Account data={data} />
        </div>
      </div>
    </>
  );
  return (
    <div className="desk" data-theme={dark ? "dark" : "light"}>
      {!permitted ? (
        <main className="staff-gate">
          <div className="gate-toolbar">
            <Link href="/">← Public website</Link>
            {theme}
          </div>
          <section>
            <Brand />
            <h1>Staff sign-in</h1>
            <p>
              {data?.actor
                ? "This Google account has no staff access. Contact an administrator or sign in with your assigned account."
                : "Use the Google account assigned to you as an administrator or department coordinator."}
            </p>
            <Account data={data} />
            {error && (
              <p role="alert">
                {error} <button onClick={refresh}>Try again</button>
              </p>
            )}
          </section>
        </main>
      ) : (
        <div className="desk-layout">
          <aside>{sidebar}</aside>
          <dialog
            ref={menu}
            aria-label="Navigation"
            className="desk-drawer"
            onClick={(e) => {
              if (e.target === e.currentTarget) menu.current?.close();
            }}
          >
            <div>{sidebar}</div>
          </dialog>
          <main className="desk-main">
            <div className="desk-toolbar">
              <button
                className="mobile-trigger"
                aria-label="Open menu"
                onClick={() => menu.current?.showModal()}
              >
                <Menu />
              </button>
              <span className="crumb">
                Parakram 2027 <ChevronRight /> <b>{tab}</b>
              </span>
              {tab !== "Settings" && tab !== "Activity" && (
                <select
                  aria-label="Filter department"
                  value={dept}
                  onChange={(e) => {
                    filter(e.target.value);
                    reset();
                  }}
                >
                  <option value="">{admin ? "All departments" : "My departments"}</option>
                  {allowed.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.shortName}
                    </option>
                  ))}
                </select>
              )}
              <button
                className="refresh-btn"
                aria-label="Refresh"
                title="Refresh records"
                disabled={loading || busy}
                onClick={async () => {
                  reset();
                  setLoading(true);
                  await refresh();
                  setLoading(false);
                }}
              >
                <RefreshCw />
                <span>{loading ? "Refreshing" : "Refresh"}</span>
              </button>
            </div>
            <div className="desk-body">
              <header>
                <h1>{tab}</h1>
                <p>
                  {!admin && index === 1 ? "View department orders and record pickups." : links[index].detail}
                </p>
              </header>
              {(message || error || busy) && (
                <div className="desk-notice" role={error ? "alert" : "status"}>
                  {!error && !busy && <CheckCircle2 />}
                  {error || (busy ? "Saving…" : message)}
                  {!busy && (
                    <button onClick={reset} aria-label="Dismiss">
                      <X />
                    </button>
                  )}
                </div>
              )}
              <fieldset disabled={busy} className="desk-view" data-page={tab} key={tab + dept}>
                {tab === "Overview" ? (
                  <Overview {...props} />
                ) : tab === "Orders" ? (
                  <Orders {...props} />
                ) : tab === "Players" ? (
                  <Players {...props} />
                ) : tab === "Teams" ? (
                  <Teams {...props} />
                ) : (
                  admin &&
                  (tab === "Coordinators" ? (
                    <Access {...props} />
                  ) : tab === "Settings" ? (
                    <Controls {...props} key={data.version} />
                  ) : (
                    <>
                      <Downloads kind="activity" />
                      <Pages
                        rows={data.logs}
                        render={(l) => (
                          <div className="record">
                            <div>
                              <b>
                                {l.actor} · {l.action}
                              </b>
                              <small>{new Date(l.created).toLocaleString("en-IN")}</small>
                            </div>
                            <span>{l.detail}</span>
                          </div>
                        )}
                      />
                    </>
                  ))
                )}
              </fieldset>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
function Bars({ title, values }: { title: string; values: [string, number][] }) {
  const max = Math.max(1, ...values.map(([, v]) => v));
  return (
    <section className="chart">
      <h2>{title}</h2>
      {values.map(([key, value]) => (
        <div className="pk-bar" key={key}>
          <span>{key}</span>
          <div>
            <i style={{ width: (value / max) * 100 + "%" }} />
          </div>
          <b>{value}</b>
        </div>
      ))}
    </section>
  );
}
function Overview({ data, dept, allowed, admin }: Props) {
  const inside = (v: { dept: string }) => !dept || v.dept === dept;
  const orders = data.orders.filter(inside),
    teams = data.teams.filter(inside),
    players = data.players.filter(inside);
  const verified = orders.filter((o) => paid(o.status));
  const totals = [
    {
      label: "Jersey orders",
      value: orders.length,
      meta: orders.filter((o) => o.status === "Under review").length + " awaiting review",
      Icon: Shirt,
    },
    admin
      ? {
          label: "Verified payments",
          value: "₹" + verified.reduce((a, o) => a + o.price, 0).toLocaleString("en-IN"),
          meta: verified.length + (verified.length === 1 ? " verified order" : " verified orders"),
          Icon: IndianRupee,
        }
      : {
          label: "Ready for pickup",
          value: orders.filter((o) => o.status === "Ready for pickup").length,
          meta: verified.length + " verified orders",
          Icon: PackageCheck,
        },
    {
      label: "Players",
      value: players.length,
      meta: teams.length + (teams.length === 1 ? " team" : " teams"),
      Icon: Users,
    },
    {
      label: "Collected",
      value: orders.filter((o) => o.status === "Collected").length,
      meta: orders.filter((o) => o.status === "Ready for pickup").length + " ready for pickup",
      Icon: PackageCheck,
    },
  ];
  const [today] = useState(() => Date.now());
  const days = Array.from({ length: 7 }, (_, i) => new Date(today - (6 - i) * 86400000));
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const day = (date: Date) => formatter.format(date);
  const trend = new Map<string, number>();
  for (const order of orders) {
    const key = day(new Date(order.created));
    trend.set(key, (trend.get(key) || 0) + 1);
  }
  return (
    <>
      <section className="tally">
        {totals.map(({ label, value, meta, Icon }) => (
          <div key={label}>
            <span>
              <Icon />
              {label}
            </span>
            <strong>{value}</strong>
            <small>{meta}</small>
          </div>
        ))}
      </section>
      <div className="charts">
        <section className="chart week">
          <div className="week-heading">
            <h2>Jersey orders</h2>
            <small>Last 7 days</small>
          </div>
          <div className="week-plot">
            {days.map((d) => {
              const count = trend.get(day(d)) || 0;
              const max = Math.max(1, ...days.map((d) => trend.get(day(d)) || 0));
              return (
                <div key={day(d)}>
                  <b>{count}</b>
                  <i style={{ height: (count / max) * 72 + "%" }} />
                  <span>{day(d).slice(0, -5)}</span>
                </div>
              );
            })}
          </div>
        </section>
        <Bars
          title="Order status"
          values={stages.map((s) => [s, orders.filter((o) => o.status === s).length])}
        />
        <div className="chart-stack">
          <Bars
            title="Verified sizes"
            values={sizes.map((s) => [s, verified.filter((o) => o.size === s).length])}
          />
        </div>
        <Bars
          title="Orders by department"
          values={allowed
            .filter((insideDept) => !dept || dept === insideDept.slug)
            .map((d) => [deptName(d.slug), orders.filter((o) => o.dept === d.slug).length])}
        />
        <Bars
          title="Teams by sport"
          values={sports.map((s) => [s.name, teams.filter((t) => t.sport === s.slug).length])}
        />
        <div className="chart-stack">
          <Bars
            title="Players by division"
            values={["Male", "Female"].map((g) => [g, players.filter((o) => o.gender === g).length])}
          />
          <Bars
            title="Team approvals"
            values={["Draft", "Submitted", "Approved"].map((s) => [
              s,
              teams.filter((o) => o.status === s).length,
            ])}
          />
        </div>
      </div>
    </>
  );
}

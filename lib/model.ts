import { z } from "zod";
import { departments } from "@/app/data/departments";
import { sports } from "@/app/data/sports";

export const event = "PK27";
export const deptName = (slug: string) => departments.find((d) => d.slug === slug)?.shortName ?? slug;
export const sportName = (slug: string) => sports.find((s) => s.slug === slug)?.name ?? slug;
export const sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL"] as const;
export const years = ["FE", "SE", "TE", "BE"] as const;
export const yearNames = { FE: "First year", SE: "Second year", TE: "Third year", BE: "Fourth year" };
export function yearsFor(dept: string): readonly (typeof years)[number][] {
  return dept === "fy" ? ["FE"] : ["SE", "TE", "BE"];
}
export const genders = ["Male", "Female"] as const;
export const formats = ["Team", "Singles", "Doubles"] as const;
export const stages = [
  "Awaiting payment",
  "Under review",
  "Correction needed",
  "Confirmed",
  "Ready for pickup",
  "Collected",
] as const;
export const paid = (s: Order["status"]) => stages.indexOf(s) >= 3;
export const gates = ["orders", "payments", "edits", "teams", "submissions", "collection"] as const;
export const labels = {
  orders: "New orders",
  payments: "Payment references",
  edits: "Jersey changes",
  teams: "Roster changes",
  submissions: "Team submissions",
  collection: "Jersey pickup",
};
export const limits = z
  .object({
    min: z.int().min(1).max(50),
    max: z.int().min(1).max(50),
    bench: z.int().min(0).max(30),
    formats: z.array(z.enum(formats)).min(1),
  })
  .refine((r) => r.min <= r.max, "Minimum cannot exceed maximum");
export const settingsSchema = z.object({
  price: z.int().min(1).max(10000),
  windows: z.record(
    z.enum(gates),
    z.object({ open: z.boolean(), until: z.union([z.literal(""), z.iso.datetime()]) }),
  ),
  pickup: z.string().trim().max(240),
  rules: z.record(z.enum(sports.map((s) => s.slug)), limits),
});
export type Settings = z.infer<typeof settingsSchema>;
export const defaults: Settings = settingsSchema.parse({
  price: 400,
  pickup: "",
  windows: Object.fromEntries(gates.map((key) => [key, { open: false, until: "" }])),
  rules: Object.fromEntries(
    sports.map((s) => {
      const racket = ["badminton", "carrom", "table-tennis"].includes(s.slug);
      return [
        s.slug,
        {
          min: 1,
          max: 20,
          bench: 5,
          formats: racket ? ["Singles", "Doubles"] : s.slug === "chess" ? ["Singles"] : ["Team"],
        },
      ];
    }),
  ),
});
export const isOpen = (settings: Settings, key: (typeof gates)[number]) => {
  const gate = settings.windows[key];
  return gate.open && (!gate.until || Date.parse(gate.until) > Date.now());
};
export function canonical(email: string) {
  const [name, domain] = email.trim().toLowerCase().split("@");
  return ["gmail.com", "googlemail.com"].includes(domain)
    ? name.split("+")[0].replaceAll(".", "") + "@gmail.com"
    : "";
}
const id = z.uuid();
const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .regex(/^[^\p{C}]+$/u);
const code = (max: number) =>
  text(max)
    .toUpperCase()
    .regex(/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/, "Use letters, numbers or hyphens");
const dept = z.enum(departments.map((d) => d.slug));
const email = z
  .email()
  .max(200)
  .refine((e) => !!canonical(e), "Enter a personal Gmail address");
export const student = z
  .object({
    name: text(80),
    dept,
    roll: code(24),
    year: z.enum(years),
    division: code(8),
    gender: z.enum(genders),
  })
  .refine((s) => yearsFor(s.dept).includes(s.year), {
    path: ["year"],
    message: "First Year Engineering requires FE. Other departments require SE, TE or BE.",
  });
export const jersey = student.safeExtend({
  print: text(12)
    .toUpperCase()
    .max(12)
    .regex(/^[\p{L}\p{M}0-9 .'-]+$/u, "Check the jersey name"),
  number: z.string().regex(/^\d{1,2}$/, "Use one or two digits"),
  size: z.enum(sizes),
});
export const player = student.safeExtend({
  email,
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Use a 10-digit mobile number"),
});
export const team = z.object({
  name: text(60),
  dept,
  sport: z.enum(sports.map((s) => s.slug)),
  gender: z.enum(genders),
  format: z.enum(formats),
  members: z.array(z.object({ id, role: z.enum(["Captain", "Vice captain", "Player", "Reserve"]) })).max(80),
});
export const reference = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{8,35}$/, "Enter the UPI reference without spaces");
const affectedTeams = z.array(z.object({ id, version: z.int() })).max(100);
export const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("undoVerification"), id, version: z.int(), reason: text(240) }),
  z.object({ action: z.literal("deletePlayer"), id, version: z.int(), teams: affectedTeams }),
  z.object({
    action: z.literal("replaceQR"),
    previous: id.nullable(),
    image: z.string().min(1).max(2800000).base64(),
  }),
  z.object({ action: z.literal("order"), data: jersey, price: z.int(), version: z.int().optional() }),
  z.object({ action: z.literal("pay"), reference, version: z.int() }),
  z.object({
    action: z.literal("review"),
    items: z
      .array(z.object({ id, version: z.int() }))
      .min(1)
      .max(2500),
    status: z.enum(["Correction needed", "Confirmed", "Ready for pickup"]),
    note: z.string().trim().max(240),
  }),
  z.object({
    action: z.literal("collect"),
    id,
    token: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[0-9A-F]{16}$/),
  }),
  z.object({ action: z.literal("assign"), dept, email, remove: z.boolean() }),
  z.object({
    action: z.literal("players"),
    teams: affectedTeams.optional(),
    data: z.array(player).min(1).max(2000),
    id: id.optional(),
    version: z.int().optional(),
  }),
  z.object({
    action: z.literal("team"),
    data: team,
    id: id.optional(),
    version: z.int().optional(),
    submit: z.boolean(),
  }),
  z.object({
    action: z.literal("decide"),
    id,
    version: z.int(),
    status: z.enum(["Draft", "Approved", "Delete"]),
  }),
  z.object({ action: z.literal("settings"), data: settingsSchema, version: z.int() }),
]);
export type Command = z.infer<typeof command>;
export type Jersey = z.infer<typeof jersey>;
export type Student = z.infer<typeof student>;
type RecordBase = { id: string; version: number; created: string };
export type Order = RecordBase &
  Jersey & {
    email: string;
    price: number;
    status: (typeof stages)[number];
    reference: string;
    note: string;
    token?: string;
    collected: string | null;
    verified: string | null;
  };
export type Player = RecordBase & z.infer<typeof player>;
export type Team = RecordBase & z.infer<typeof team> & { status: "Draft" | "Submitted" | "Approved" };
export type Actor = {
  email: string;
  name: string;
  role: "admin" | "coordinator" | "student";
  depts: string[];
};
export type PublicData = {
  enabled: boolean;
  actor: Actor | null;
  settings: Settings;
  version: number;
  order: Order | null;
  qrId: string | null;
};
export type Workspace = PublicData & {
  actor: Actor;
  orders: Order[];
  players: Player[];
  teams: Team[];
  staff: { email: string; dept: string }[];
  logs: { actor: string; action: string; detail: string; created: string }[];
};
export function rollKey(s: Student) {
  return [s.dept, s.year, s.division, s.roll]
    .map((x) => x.replaceAll("-", "").replace(/^0+(?=\d)/, ""))
    .join("/");
}

import { FF } from "./fleet-raw";

export type LatLng = { lat: number; lng: number };
export type Vehicle = any;
export type Driver = any;
export type Journey = any;
export type FleetEvent = any;

/** Convert the design's schematic x/y coordinates to real Leeds lat/lng. */
export const toLatLng = (x: number, y: number): LatLng => ({
  lat: 53.7997 - (y - 335) * 0.000459,
  lng: -1.5492 + (x - 500) * 0.000556,
});

export const NOW: number = FF.NOW;
export const DAY: number = FF.DAY;
export const places = FF.P as Record<string, { n: string; x: number; y: number; road: string }>;
export const vehicles: Vehicle[] = FF.vehicles;
export const drivers: Driver[] = FF.drivers;
export const journeys: Journey[] = FF.journeys;
export const events: FleetEvent[] = FF.events;
export const issues: any[] = FF.issues;
export const resolvedHistory: any[] = FF.resolvedHistory;
export const SRC: any = FF.SRC;

export const vehicleById = (id: string) => vehicles.find((v) => v.id === id);
export const driverById = (id: string | null) => drivers.find((d) => d.id === id);
export const journeyById = (id: string) => journeys.find((j) => j.id === id);
export const placeName = (k: string) => places[k]?.n ?? k;

export const STATUS: any = {
  driving: { label: "Driving", tone: "success" },
  customer: { label: "At customer", tone: "primary" },
  office: { label: "At office", tone: "muted" },
  parked: { label: "Parked", tone: "muted" },
  attention: { label: "Needs attention", tone: "danger" },
};

export const EVENT_LABEL: any = {
  braking: "Harsh braking",
  speeding: "Speeding",
  accel: "Harsh acceleration",
  corner: "Harsh cornering",
  phone: "Phone handling",
};

// Cost model (demo assumptions)
export const DIESEL_PER_LITRE = 1.42;
export const KWH_PRICE = 0.28;
export function fuelCost(v: Vehicle, miles: number) {
  if (v.fuel === "Electric") return (miles / v.effBase) * KWH_PRICE;
  return (miles / v.effBase) * 4.546 * DIESEL_PER_LITRE;
}
export const FIXED_MONTHLY: any = {
  v1: { lease: 389, insurance: 96, tax: 27, maintenance: 48 },
  v2: { lease: 412, insurance: 96, tax: 27, maintenance: 52 },
  v3: { lease: 279, insurance: 96, tax: 27, maintenance: 40 },
  v4: { lease: 0, insurance: 96, tax: 27, maintenance: 71 },
  v5: { lease: 0, insurance: 96, tax: 27, maintenance: 88 },
  v6: { lease: 529, insurance: 112, tax: 0, maintenance: 22 },
};

export const journeysSince = (ms: number) => journeys.filter((j) => j.ts > NOW - ms);
export const milesFor = (list: Journey[]) => list.reduce((s, j) => s + j.dist, 0);

export function vehicleMonth(v: Vehicle) {
  const js = journeysSince(30 * DAY).filter((j) => j.v === v.id);
  const miles = milesFor(js);
  const fuel = fuelCost(v, miles);
  const f = FIXED_MONTHLY[v.id];
  const total = fuel + f.lease + f.insurance + f.tax + f.maintenance;
  const business = milesFor(js.filter((j) => j.cls === "Business"));
  return { miles, fuel, ...f, total, perMile: miles ? total / miles : 0, journeys: js.length, business };
}

export const gbp = (n: number, dp = 0) =>
  "£" + n.toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const mi = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 1 }) + " mi";
export const time = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
export const dayLabel = (ms: number) => {
  const d = new Date(ms);
  const today = new Date(NOW);
  if (d.toDateString() === today.toDateString()) return "Today";
  const y = new Date(NOW - DAY);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  const W = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${W[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]}`;
};
export const dateLong = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const daysUntil = (iso: string) => Math.round((new Date(iso).getTime() - NOW) / DAY);

export function compliance() {
  const items: { v: Vehicle; kind: string; date: string; days: number }[] = [];
  for (const v of vehicles) {
    for (const [kind, key] of [["MOT", "mot"], ["Service", "service"], ["Road tax", "tax"], ["Insurance", "ins"]] as const) {
      items.push({ v, kind, date: v[key], days: daysUntil(v[key]) });
    }
  }
  return items.sort((a, b) => a.days - b.days);
}

// ---------- Scoring model ----------
// Every journey gets five category scores; its overall score is their mean.
// Vehicle, driver and fleet scores are distance-weighted averages of journey scores,
// so the dashboard number is literally an amalgamation of the journeys underneath it.
export const SCORE_KEYS = ["distraction", "accel", "speed", "corner", "braking"] as const;
export type ScoreKey = (typeof SCORE_KEYS)[number];
export const SCORE_LABEL: Record<ScoreKey, string> = {
  distraction: "Mobile use",
  accel: "Smooth driving",
  speed: "Speed",
  corner: "Cornering",
  braking: "Braking",
};
const EVENT_KEY: Record<string, ScoreKey> = { phone: "distraction", accel: "accel", speeding: "speed", corner: "corner", braking: "braking" };
const PENALTY: Record<string, number> = { High: 22, Medium: 14, Low: 7 };
const jitter = (id: string, k: number) => {
  let h = k * 131;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (h % 21) - 10;
};
for (const j of journeys) {
  const d = drivers.find((x) => x.id === j.d);
  const subs = {} as Record<ScoreKey, number>;
  SCORE_KEYS.forEach((k, i) => {
    const pen = j.events.filter((e: any) => EVENT_KEY[e.type] === k).reduce((s: number, e: any) => s + (PENALTY[e.sev] ?? 0), 0);
    // Compress into a realistic band: most scores land 70–90, rarely above 93.
    const raw = d.sub[k] + jitter(j.id, i) - pen * 0.6;
    subs[k] = Math.max(55, Math.min(93, Math.round(62 + (raw - 50) * 0.5)));
  });
  j.subs = subs;
  j.score = Math.round(SCORE_KEYS.reduce((s, k) => s + subs[k], 0) / SCORE_KEYS.length);
}

export type ScoreSummary = { overall: number; subs: Record<ScoreKey, number>; journeys: number; miles: number; minutes: number };
export function aggregate(list: Journey[]): ScoreSummary {
  const miles = list.reduce((s, j) => s + j.dist, 0) || 1;
  const w = (f: (j: Journey) => number) => Math.round(list.reduce((s, j) => s + f(j) * j.dist, 0) / miles);
  const subs = {} as Record<ScoreKey, number>;
  SCORE_KEYS.forEach((k) => (subs[k] = w((j) => j.subs[k])));
  return { overall: w((j) => j.score), subs, journeys: list.length, miles, minutes: list.reduce((s, j) => s + j.dur, 0) };
}
const window30 = () => journeys.filter((j) => j.ts > NOW - 30 * DAY);
export const fleetScore = () => aggregate(window30());
export const vehicleScore = (id: string) => aggregate(window30().filter((j) => j.v === id));
export const driverScore = (id: string) => aggregate(window30().filter((j) => j.d === id));

// Keep driver cards consistent with their journeys.
for (const d of drivers) {
  const a = driverScore(d.id);
  if (a.journeys) {
    d.score = a.overall;
    d.sub = { ...d.sub, ...a.subs };
    d.series = [...d.series.slice(0, -1), a.overall];
  }
}

export const scoreTone = (s: number) => (s >= 85 ? "success" : s >= 70 ? "warning" : "danger");

// Extra signals available from richer data sources (Geotab, Smartcar, OEM APIs).
export type VehicleData = { source: string; items: { k: string; v: string; tone?: "danger" | "warning" | "success" }[] };
export const VEHICLE_DATA: Record<string, VehicleData> = {
  v1: {
    source: "Geotab",
    items: [
      { k: "Fuel level", v: "62% · approx. 310 mi" },
      { k: "Engine hours", v: "1,284 h" },
      { k: "Battery voltage", v: "12.6 V", tone: "success" },
      { k: "Coolant temp", v: "88 °C" },
      { k: "Fault codes", v: "None active", tone: "success" },
      { k: "Seatbelt", v: "Fastened" },
      { k: "Idling today", v: "18 min" },
      { k: "Harsh events (7 days)", v: "3" },
    ],
  },
  v4: {
    source: "Smartcar",
    items: [
      { k: "Fuel level", v: "24% · approx. 120 mi", tone: "warning" },
      { k: "Odometer (from car)", v: "62,310 mi" },
      { k: "Tyre pressures", v: "FL 36 · FR 36 · RL 41 · RR 33 psi", tone: "warning" },
      { k: "Oil life", v: "18% remaining", tone: "warning" },
      { k: "Engine light", v: "Off", tone: "success" },
      { k: "Doors", v: "Locked" },
    ],
  },
  v6: {
    source: "Tesla Fleet API",
    items: [
      { k: "Battery", v: "78% · 214 mi range", tone: "success" },
      { k: "Charging", v: "Not plugged in" },
      { k: "Battery health", v: "96%" },
      { k: "Tyre pressures", v: "All 42 psi", tone: "success" },
      { k: "Software", v: "2026.32.4 · up to date" },
      { k: "Cabin temp", v: "19 °C" },
      { k: "Doors", v: "Locked · Sentry on" },
    ],
  },
};

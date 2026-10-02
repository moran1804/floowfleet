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
export const SRC: Record<string, string> = FF.SRC;

export const vehicleById = (id: string) => vehicles.find((v) => v.id === id);
export const driverById = (id: string | null) => drivers.find((d) => d.id === id);
export const journeyById = (id: string) => journeys.find((j) => j.id === id);
export const placeName = (k: string) => places[k]?.n ?? k;

export const STATUS: Record<string, { label: string; tone: "success" | "primary" | "muted" | "warning" | "danger" }> = {
  driving: { label: "Driving", tone: "success" },
  customer: { label: "At customer", tone: "primary" },
  office: { label: "At office", tone: "muted" },
  parked: { label: "Parked", tone: "muted" },
  attention: { label: "Needs attention", tone: "danger" },
};

export const EVENT_LABEL: Record<string, string> = {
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
export const FIXED_MONTHLY: Record<string, { lease: number; insurance: number; tax: number; maintenance: number }> = {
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
export const time = (ms: number) =>
  new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
export const dayLabel = (ms: number) => {
  const d = new Date(ms);
  const today = new Date(NOW);
  if (d.toDateString() === today.toDateString()) return "Today";
  const y = new Date(NOW - DAY);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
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

export const scoreTone = (s: number) => (s >= 85 ? "success" : s >= 70 ? "warning" : "danger");

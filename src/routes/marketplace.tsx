import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

function Logo({ c }: { c: { name: string; domain: string } }) {
  const [err, setErr] = useState(false);
  return (
    <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border bg-card">
      {err ? (
        <span className="text-sm font-semibold text-primary">{initials(c.name)}</span>
      ) : (
        <img src={`https://www.google.com/s2/favicons?domain=${c.domain}&sz=128`} alt={`${c.name} logo`} className="size-7 object-contain" loading="lazy" onError={() => setErr(true)} />
      )}
    </span>
  );
}
import { Search, Check } from "lucide-react";
import { seo } from "@/lib/seo";
import { PageHeader, Pill } from "@/components/ff";

export const Route = createFileRoute("/marketplace")({
  head: () => seo("Marketplace", "Connect FloowFleet to telematics, connected cars, fuel cards, accounting, maintenance and HR tools."),
  component: Marketplace,
});

type C = { name: string; domain: string; cat: string; desc: string; featured?: boolean; connected?: boolean };

const CONNECTORS: C[] = [
  // Telematics
  { name: "Geotab", domain: "geotab.com", cat: "Telematics", desc: "Pull live location, trips and engine data from Geotab GO devices.", featured: true },
  { name: "Verizon Connect", domain: "verizonconnect.com", cat: "Telematics", desc: "Sync vehicles, trips and driver behaviour from Reveal." },
  { name: "Samsara", domain: "samsara.com", cat: "Telematics", desc: "Import GPS, dashcam events and diagnostics from Samsara." },
  { name: "Teletrac Navman", domain: "teletracnavman.com", cat: "Telematics", desc: "Bring Director trips and alerts into FloowFleet." },
  { name: "Quartix", domain: "quartix.com", cat: "Telematics", desc: "UK vehicle tracking data, trips and timesheets." },
  { name: "Webfleet", domain: "webfleet.com", cat: "Telematics", desc: "Bridgestone Webfleet positions, trips and driving events." },
  { name: "Masternaut", domain: "masternaut.com", cat: "Telematics", desc: "Michelin Connected Fleet tracking and behaviour data." },
  { name: "Trakm8", domain: "trakm8.com", cat: "Telematics", desc: "UK telematics boxes and RH600 camera events." },
  // Connected car
  { name: "Smartcar", domain: "smartcar.com", cat: "Connected car", desc: "Connect 40+ car brands with no hardware — odometer, location, fuel.", featured: true, connected: true },
  { name: "High Mobility", domain: "high-mobility.com", cat: "Connected car", desc: "OEM-grade data from European manufacturers." },
  { name: "Ford Pro", domain: "fordpro.com", cat: "Connected car", desc: "Native Transit and Ranger data via Ford Pro Telematics." },
  { name: "Mercedes-Benz Vans", domain: "mercedes-benz.com", cat: "Connected car", desc: "Sprinter and Vito data through Mercedes PRO connect." },
  { name: "Volkswagen We Connect", domain: "volkswagen.com", cat: "Connected car", desc: "Crafter, Transporter and Caddy vehicle data." },
  { name: "Tesla Fleet API", domain: "tesla.com", cat: "Connected car", desc: "Charge level, location and mileage for Tesla vehicles." },
  // Fleet software
  { name: "Volaris", domain: "volarisgroup.com", cat: "Fleet software", desc: "Two-way sync with Volaris fleet operations software.", featured: true },
  { name: "Chevin FleetWave", domain: "chevinfleet.com", cat: "Fleet software", desc: "Share vehicle records, mileage and compliance with FleetWave." },
  { name: "Fleetio", domain: "fleetio.com", cat: "Fleet software", desc: "Send odometer readings and issues to Fleetio." },
  { name: "Jaama Key2", domain: "jaama.co.uk", cat: "Fleet software", desc: "Keep vehicles and drivers in step with Key2." },
  // Fuel & charging
  { name: "Allstar", domain: "allstarcard.co.uk", cat: "Fuel & charging", desc: "Match fuel card transactions to vehicles and journeys." },
  { name: "Shell Fleet Hub", domain: "shell.com", cat: "Fuel & charging", desc: "Fuel and EV charging transactions from Shell cards." },
  { name: "BP Fuel Cards", domain: "bp.com", cat: "Fuel & charging", desc: "Import BP fuel and BP pulse charging activity." },
  { name: "Pod Point", domain: "pod-point.com", cat: "Fuel & charging", desc: "Home and depot charging sessions for EVs." },
  { name: "Zapmap", domain: "zap-map.com", cat: "Fuel & charging", desc: "Find nearby public chargers for drivers on the road." },
  // Maintenance & compliance
  { name: "DVLA Vehicle Enquiry", domain: "gov.uk", cat: "Compliance", desc: "Automatic tax and vehicle details lookup by reg.", connected: true },
  { name: "DVSA MOT History", domain: "gov.uk", cat: "Compliance", desc: "MOT due dates and advisories pulled automatically.", connected: true },
  { name: "DVLA Licence Check", domain: "gov.uk", cat: "Compliance", desc: "Regular driver licence checks and endorsement alerts." },
  { name: "Kwik Fit Fleet", domain: "kwik-fit.com", cat: "Maintenance", desc: "Book servicing, tyres and MOTs at Kwik Fit centres." },
  { name: "Halfords Autocentres", domain: "halfords.com", cat: "Maintenance", desc: "Book and track repairs across Halfords garages." },
  { name: "Fleet Assist", domain: "fleetassist.co.uk", cat: "Maintenance", desc: "Managed maintenance network across the UK." },
  // Business tools
  { name: "Xero", domain: "xero.com", cat: "Business tools", desc: "Push mileage records for expenses and reimbursement." },
  { name: "QuickBooks", domain: "quickbooks.intuit.com", cat: "Business tools", desc: "Sync business mileage logs with QuickBooks." },
  { name: "Sage", domain: "sage.com", cat: "Business tools", desc: "Export journey and mileage data to Sage." },
  { name: "BrightHR", domain: "brighthr.com", cat: "Business tools", desc: "Keep driver details and holidays in sync." },
  { name: "Microsoft Teams", domain: "microsoft.com", cat: "Business tools", desc: "Get alerts and daily summaries in a Teams channel." },
  { name: "Google Workspace", domain: "workspace.google.com", cat: "Business tools", desc: "Single sign-on and calendar-linked journeys." },
  { name: "Zapier", domain: "zapier.com", cat: "Business tools", desc: "Connect FloowFleet to 6,000+ other apps." },
];

const CATS = ["All", ...Array.from(new Set(CONNECTORS.map((c) => c.cat)))];
const initials = (n: string) => n.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

function Marketplace() {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(CONNECTORS.map((c) => [c.name, !!c.connected])));
  const list = CONNECTORS.filter((c) => (cat === "All" || c.cat === cat) && (c.name + c.desc).toLowerCase().includes(q.toLowerCase()));
  const featured = CONNECTORS.filter((c) => c.featured);
  const showFeatured = cat === "All" && !q;

  const Tile = ({ c, big }: { c: C; big?: boolean }) => (
    <div className={`card-soft flex h-full flex-col p-5 ${big ? "bg-gradient-to-br from-card to-secondary" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <Logo c={c} />
        {on[c.name] ? <Pill tone="success" dot>Connected</Pill> : <Pill tone="muted">{c.cat}</Pill>}
      </div>
      <p className="mt-4 text-sm font-semibold">{c.name}</p>
      <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">{c.desc}</p>
      <button
        onClick={() => setOn((s) => ({ ...s, [c.name]: !s[c.name] }))}
        className={`mt-4 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors ${on[c.name] ? "border text-foreground hover:bg-secondary" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}
      >
        {on[c.name] ? <><Check className="size-3.5" /> Manage</> : "Connect"}
      </button>
    </div>
  );

  return (
    <>
      <PageHeader eyebrow="Integrations" title="Marketplace" sub={`${CONNECTORS.length} connectors · ${Object.values(on).filter(Boolean).length} connected`} />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search connectors" className="w-full rounded-full border bg-card py-2 pl-9 pr-4 text-sm outline-none focus:border-primary" />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATS.map((x) => (
            <button key={x} onClick={() => setCat(x)} className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${cat === x ? "bg-navy text-navy-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>{x}</button>
          ))}
        </div>
      </div>

      {showFeatured && (
        <>
          <h2 className="mb-3 text-sm font-semibold">Featured</h2>
          <div className="mb-8 grid gap-4 md:grid-cols-3">{featured.map((c) => <Tile key={c.name} c={c} big />)}</div>
          <h2 className="mb-3 text-sm font-semibold">All connectors</h2>
        </>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((c) => <Tile key={c.name} c={c} />)}</div>
      {!list.length && <p className="py-12 text-center text-sm text-muted-foreground">No connectors match "{q}".</p>}
    </>
  );
}

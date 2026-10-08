import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { seo } from "@/lib/seo";
import { PlaceTag, usePlaces, placeAt } from "@/lib/places";
import { MapPin, ChevronDown } from "lucide-react";
import type { LatLng } from "@/data/fleet";
import { Pill, Avatar } from "@/components/ff";
import { FleetMap, TONE_HEX } from "@/components/FleetMap";
import { vehicles, driverById, STATUS, toLatLng, journeys, NOW } from "@/data/fleet";

export const Route = createFileRoute("/map")({
  head: () => seo("Live map", "See every vehicle's live or last known location on Google Maps."),
  component: LiveMap,
});

function LiveMap() {
  const [sel, setSel] = useState<string | null>("v1");
  const places = usePlaces();
  const [showPlaces, setShowPlaces] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [focus, setFocus] = useState<{ center: LatLng; zoom?: number } | null>(null);
  const v = vehicles.find((x) => x.id === sel);
  const today = v ? journeys.filter((j) => j.v === v.id && j.ts > new Date(NOW).setHours(0, 0, 0, 0)) : [];
  return (
    <div className="-mx-4 -my-6 flex flex-col overflow-hidden md:-mx-10 md:-my-10 lg:grid lg:h-[calc(100vh-3.5rem)] lg:grid-cols-[340px_1fr]">
      <aside className="order-2 min-w-0 bg-card p-4 lg:order-none lg:overflow-y-auto lg:border-r lg:p-5">
        <h1 className="font-display text-2xl">Live map</h1>
        <p className="mb-5 text-xs text-muted-foreground">Updated just now · tap a vehicle to focus</p>
        <ul className="flex flex-col gap-1">
          {vehicles.map((x) => {
            const d = driverById(x.driver);
            const st = STATUS[x.status];
            return (
              <li key={x.id}>
                <button onClick={() => setSel(x.id)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors ${sel === x.id ? "bg-secondary" : "hover:bg-secondary/60"}`}>
                  <Avatar ini={d.ini} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{x.reg}</span>
                    <span className="block truncate text-xs text-muted-foreground">{d.name} · {x.loc}</span>
                    <span className="mt-1 block empty:hidden"><PlaceTag x={x.x} y={x.y} /></span>
                  </span>
                  <Pill tone={st.tone} dot>{x.status === "driving" ? `${x.speed}` : ""}{x.status === "driving" ? " mph" : st.label}</Pill>
                </button>
              </li>
            );
          })}
        </ul>
        {v && (
          <div className="mt-6 rounded-xl border p-4 animate-in fade-in slide-in-from-bottom-2">
            <p className="text-xs text-muted-foreground">{v.make} {v.model} · {v.fuel}</p>
            <p className="mt-1 text-sm font-medium">{v.loc}</p>
            <div className="mt-1.5 empty:hidden"><PlaceTag x={v.x} y={v.y} /></div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div><dt className="text-muted-foreground">Speed</dt><dd className="tnum font-medium">{v.speed} mph</dd></div>
              <div><dt className="text-muted-foreground">{v.since ? "Since" : "Started"}</dt><dd className="font-medium">{v.since ?? v.jStart}</dd></div>
              <div><dt className="text-muted-foreground">Today</dt><dd className="tnum font-medium">{today.length} trips</dd></div>
            </dl>
            <Link to="/vehicles/$id" params={{ id: v.id }} className="mt-4 inline-block text-xs font-medium text-primary">View vehicle →</Link>
          </div>
        )}
      </aside>
      <div className="relative order-1 min-w-0 lg:order-none lg:h-full">
      <div className="absolute right-3 top-3 z-10 w-64 max-w-[calc(100%-1.5rem)] rounded-xl border bg-card/95 shadow-lg backdrop-blur">
        <div className="flex items-center gap-2 p-2.5">
          <button onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} className="-m-1 flex flex-1 items-center gap-2 rounded-lg p-1 text-left text-sm font-medium hover:bg-secondary">
            <MapPin className="size-4 shrink-0 text-primary" /> Favourite places
            <span className="rounded-full bg-secondary px-1.5 text-xs font-normal text-muted-foreground">{places.length}</span>
            <ChevronDown className={`ml-auto size-4 shrink-0 text-muted-foreground transition-transform ${menuOpen ? "rotate-180" : ""}`} />
          </button>
          <button role="switch" aria-checked={showPlaces} aria-label="Show favourite places" onClick={() => setShowPlaces((s) => !s)} className={`relative h-5 w-9 rounded-full transition-colors ${showPlaces ? "bg-primary" : "bg-muted"}`}>
            <span className={`absolute top-0.5 size-4 rounded-full bg-background shadow transition-all ${showPlaces ? "left-[18px]" : "left-0.5"}`} />
          </button>
        </div>
        {menuOpen && (
          <ul className="max-h-64 overflow-y-auto border-t p-1">
            {places.length === 0 && <li className="p-2 text-xs text-muted-foreground">No places saved yet.</li>}
            {places.map((p) => {
              const n = vehicles.filter((x) => placeAt(toLatLng(x.x, x.y), [p])).length;
              return (
                <li key={p.id}>
                  <button onClick={() => { setShowPlaces(true); setFocus({ center: { lat: p.lat, lng: p.lng }, zoom: p.radius_m <= 400 ? 16 : p.radius_m <= 900 ? 15 : 14 }); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-secondary">
                    <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
                    <span className="text-xs text-muted-foreground">{n ? `${n} here` : `${p.radius_m} m`}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="absolute bottom-3 left-3 z-10 rounded-xl border bg-card/95 p-3 shadow-lg backdrop-blur">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Key</p>
        <ul className="space-y-1.5 text-xs">
          {[...new Map(Object.values(STATUS).map((s: any) => [s.tone, s])).values()].map((s: any) => {
            const labels = Object.entries(STATUS).filter(([, x]: any) => x.tone === s.tone);
            const n = vehicles.filter((x) => STATUS[x.status].tone === s.tone).length;
            return (
              <li key={s.tone} className="flex items-center gap-2">
                <span className="size-3.5 shrink-0 rounded-full border-2 border-background shadow-sm ring-1 ring-border" style={{ background: TONE_HEX[s.tone] }} />
                <span className="flex-1">{labels.map(([, x]: any) => x.label).join(" / ")}</span>
                <span className="tnum pl-3 font-medium text-muted-foreground">{n}</span>
              </li>
            );
          })}
          {showPlaces && (
            <li className="flex items-center gap-2 border-t pt-1.5">
              <span className="size-3.5 shrink-0 rounded-full border-2 border-primary bg-primary/20" />
              <span>Favourite place</span>
            </li>
          )}
        </ul>
      </div>
      <FleetMap
        focus={focus}
        className="h-[45vh] min-h-[280px] rounded-none lg:h-full"
        fit={false}
        circles={(showPlaces ? places : []).map((p) => ({ id: p.id, center: { lat: p.lat, lng: p.lng }, radius: p.radius_m }))}
        zoom={11}
        center={v ? toLatLng(v.x, v.y) : undefined}
        markers={vehicles.map((x) => ({
          id: x.id,
          position: toLatLng(x.x, x.y),
          label: driverById(x.driver)?.ini,
          color: TONE_HEX[STATUS[x.status].tone],
          size: "md",
          selected: x.id === sel,
          title: x.reg,
          onClick: () => setSel(x.id),
        }))}
      />
      </div>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { seo } from "@/lib/seo";
import { PlaceTag, usePlaces } from "@/lib/places";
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
      <FleetMap
        className="order-1 h-[45vh] min-h-[280px] rounded-none lg:order-none lg:h-full"
        fit={false}
        circles={places.map((p) => ({ id: p.id, center: { lat: p.lat, lng: p.lng }, radius: p.radius_m }))}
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
  );
}

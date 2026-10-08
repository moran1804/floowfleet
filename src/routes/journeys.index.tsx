import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { seo } from "@/lib/seo";
import { Card, PageHeader, Pill, Table, Score, MobileRow } from "@/components/ff";
import { journeys, vehicles, drivers, driverById, vehicleById, dayLabel, time, placeName, mi, milesFor } from "@/data/fleet";

export const Route = createFileRoute("/journeys/")({
  validateSearch: (s: Record<string, unknown>): { vehicle?: string; driver?: string } => ({
    ...(typeof s['vehicle'] === "string" ? { vehicle: s['vehicle'] } : {}),
    ...(typeof s['driver'] === "string" ? { driver: s['driver'] } : {}),
  }),
  head: () => seo("Journeys", "Every trip your vehicles have made, with distance, driving score and business or personal classification."),
  component: Journeys,
});

const FILTERS = ["All", "Business", "Personal", "With events"] as const;

function Journeys() {
  const navigate = useNavigate();
  const { vehicle, driver } = Route.useSearch();
  const veh = vehicle ? vehicleById(vehicle) : undefined;
  const drv = driver ? driverById(driver) : undefined;
  const setSearch = (next: { vehicle?: string; driver?: string }) =>
    navigate({ to: "/journeys", search: { ...(next.vehicle ? { vehicle: next.vehicle } : {}), ...(next.driver ? { driver: next.driver } : {}) } });
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const base = journeys.filter((j) => (!veh || j.v === veh.id) && (!drv || j.d === drv.id));
  const list = base.filter((j) => (f === "All" ? true : f === "With events" ? j.events.length : j.cls === f));
  return (
    <>
      {veh && (
        <nav className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link to="/vehicles" className="hover:text-foreground">Vehicles</Link>
          <span>/</span>
          <Link to="/vehicles/$id" params={{ id: veh.id }} className="hover:text-foreground">{veh.reg}</Link>
          <span>/</span>
          <span className="text-foreground">Journeys</span>
        </nav>
      )}
      <PageHeader
        eyebrow="Last 30 days"
        title={["Journeys", veh?.reg, drv?.name].filter(Boolean).join(" · ")}
        sub={`${base.length} journeys · ${Math.round(milesFor(base)).toLocaleString("en-GB")} miles`}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2 [&>button]:py-2 sm:[&>button]:py-1.5">
        {FILTERS.map((x) => (
          <button key={x} onClick={() => setF(x)} className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${f === x ? "bg-navy text-navy-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>{x}</button>
        ))}
        <select
          aria-label="Filter by driver"
          value={drv?.id ?? ""}
          onChange={(e) => setSearch({ vehicle: veh?.id, driver: e.target.value })}
          className="w-full rounded-full border bg-card px-4 py-2 text-sm sm:ml-auto sm:w-auto sm:py-1.5 sm:text-xs font-medium outline-none focus:border-primary"
        >
          <option value="">All drivers</option>
          {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select
          aria-label="Filter by vehicle"
          value={veh?.id ?? ""}
          onChange={(e) => setSearch({ vehicle: e.target.value, driver: drv?.id })}
          className="w-full rounded-full border bg-card px-4 py-2 text-sm sm:w-auto sm:py-1.5 sm:text-xs font-medium outline-none focus:border-primary"
        >
          <option value="">All vehicles</option>
          {vehicles.map((v) => <option key={v.id} value={v.id}>{v.reg} · {v.make} {v.model}</option>)}
        </select>
        {(veh || drv) && <button onClick={() => setSearch({})} className="text-xs font-medium text-primary hover:underline">Clear</button>}
      </div>
      <Card>
        <Table
          mobile={list.slice(0, 60).map((j) => (
            <MobileRow
              key={j.id}
              onClick={() => navigate({ to: "/journeys/$id", params: { id: j.id } })}
              title={`${dayLabel(j.ts)} · ${time(j.ts)}`}
              sub={`${placeName(j.from)} → ${placeName(j.to)}`}
              meta={<><span>{driverById(j.d)?.name} · {vehicleById(j.v)?.reg}</span><span className="tnum">{mi(j.dist)} · {j.dur} min</span><Pill tone={j.cls === "Business" ? "primary" : "muted"}>{j.cls}</Pill>{j.events.length > 0 && <Pill tone="warning">{j.events.length} {j.events.length === 1 ? "event" : "events"}</Pill>}</>}
              right={<Score value={j.score} size={40} />}
            />
          ))}
          head={["When", "Driver", "Vehicle", "Route", "Distance", "Duration", "Type", "Events", "Score"]}>
          {list.slice(0, 60).map((j) => (
            <tr key={j.id} className="cursor-pointer" onClick={() => navigate({ to: "/journeys/$id", params: { id: j.id } })}>
              <td className="font-medium">{dayLabel(j.ts)} · {time(j.ts)}</td>
              <td>{driverById(j.d)?.name}</td>
              <td className="text-muted-foreground">{vehicleById(j.v)?.reg}</td>
              <td className="text-muted-foreground">{placeName(j.from)} → {placeName(j.to)}</td>
              <td className="tnum">{mi(j.dist)}</td>
              <td className="tnum">{j.dur} min</td>
              <td><Pill tone={j.cls === "Business" ? "primary" : "muted"}>{j.cls}</Pill></td>
              <td className="tnum">{j.events.length ? <Pill tone="warning">{j.events.length}</Pill> : <span className="text-muted-foreground">—</span>}</td>
              <td><Score value={j.score} size={32} /></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}

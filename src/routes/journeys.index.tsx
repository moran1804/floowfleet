import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { X } from "lucide-react";
import { seo } from "@/lib/seo";
import { Card, PageHeader, Pill, Table, Score } from "@/components/ff";
import { journeys, driverById, vehicleById, dayLabel, time, placeName, mi, milesFor } from "@/data/fleet";

export const Route = createFileRoute("/journeys/")({
  validateSearch: (s: Record<string, unknown>): { vehicle?: string } => (typeof s['vehicle'] === "string" ? { vehicle: s['vehicle'] } : {}),
  head: () => seo("Journeys", "Every trip your vehicles have made, with distance, driving score and business or personal classification."),
  component: Journeys,
});

const FILTERS = ["All", "Business", "Personal", "With events"] as const;

function Journeys() {
  const navigate = useNavigate();
  const { vehicle } = Route.useSearch();
  const veh = vehicle ? vehicleById(vehicle) : undefined;
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const base = veh ? journeys.filter((j) => j.v === veh.id) : journeys;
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
        title={veh ? `Journeys · ${veh.reg}` : "Journeys"}
        sub={`${base.length} journeys · ${Math.round(milesFor(base)).toLocaleString("en-GB")} miles`}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((x) => (
          <button key={x} onClick={() => setF(x)} className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${f === x ? "bg-navy text-navy-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>{x}</button>
        ))}
        {veh && (
          <Link to="/journeys" className="ml-auto inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
            {veh.reg} <X className="size-3" />
          </Link>
        )}
      </div>
      <Card>
        <Table head={["When", "Driver", "Vehicle", "Route", "Distance", "Duration", "Type", "Events", "Score"]}>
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

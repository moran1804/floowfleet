import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { seo } from "@/lib/seo";
import { Card, PageHeader, Pill, Table, Score } from "@/components/ff";
import { journeys, driverById, vehicleById, dayLabel, time, placeName, mi, milesFor } from "@/data/fleet";

export const Route = createFileRoute("/journeys/")({
  head: () => seo("Journeys", "Every trip your vehicles have made, with distance, driving score and business or personal classification."),
  component: Journeys,
});

const FILTERS = ["All", "Business", "Personal", "With events"] as const;

function Journeys() {
  const navigate = useNavigate();
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const list = journeys.filter((j) => (f === "All" ? true : f === "With events" ? j.events.length : j.cls === f));
  return (
    <>
      <PageHeader eyebrow="Last 30 days" title="Journeys" sub={`${journeys.length} journeys · ${Math.round(milesFor(journeys)).toLocaleString("en-GB")} miles`} />
      <div className="mb-4 flex gap-2">
        {FILTERS.map((x) => (
          <button key={x} onClick={() => setF(x)} className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${f === x ? "bg-navy text-navy-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>{x}</button>
        ))}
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

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader, Pill, Stat, Score, ScoreBoard } from "@/components/ff";
import { FleetMap } from "@/components/FleetMap";
import { journeyById, driverById, vehicleById, toLatLng, placeName, dayLabel, time, mi, EVENT_LABEL } from "@/data/fleet";

export const Route = createFileRoute("/journeys/$id")({
  loader: ({ params }) => {
    if (!journeyById(params.id)) throw notFound();
    return { id: params.id };
  },
  head: ({ loaderData }) => (loaderData ? seo(`Journey ${loaderData.id}`, "Route, driving events and score for this journey.") : { meta: [{ title: "Journey not found" }] }),
  component: JourneyDetail,
});

function JourneyDetail() {
  const { id } = Route.useParams();
  const j = journeyById(id)!;
  const d = driverById(j.d);
  const v = vehicleById(j.v);
  const [cls, setCls] = useState<string>(j.cls);
  const path = j.pts.map(([x, y]: [number, number]) => toLatLng(x, y));
  return (
    <>
      <Link to="/journeys" className="mb-4 inline-block text-xs text-muted-foreground hover:text-foreground">← Journeys</Link>
      <PageHeader
        eyebrow={`${dayLabel(j.ts)} · ${time(j.ts)} – ${time(j.te)}`}
        title={`${placeName(j.from)} to ${placeName(j.to)}`}
        sub={`${d.name} in ${v.reg} · recorded by ${j.src}`}
        right={
          <div className="flex rounded-full bg-card p-1 text-xs font-medium shadow-[var(--shadow-soft)]">
            {["Business", "Personal", "Commute"].map((c) => (
              <button key={c} onClick={() => setCls(c)} className={`rounded-full px-3 py-1.5 transition-colors ${cls === c ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{c}</button>
            ))}
          </div>
        }
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Distance" value={mi(j.dist)} />
        <Stat label="Duration" value={`${j.dur} min`} />
        <Stat label="Average / max speed" value={`${Math.round(j.avg)} / ${j.max}`} hint="mph" />
        <Card className="flex items-center gap-4"><Score value={j.score} size={60} /><div><p className="text-xs text-muted-foreground">Journey score</p><p className="text-sm font-medium">{j.events.length ? `${j.events.length} events` : "Clean drive"}</p></div></Card>
      </div>
      <section className="mt-6">
        <ScoreBoard s={{ overall: j.score, subs: j.subs }} title="Journey score" compact />
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-2 lg:col-span-2">
          <FleetMap
            className="h-[460px]"
            lines={[{ id: j.id, path, color: "#0F4DAE", weight: 5 }]}
            markers={[
              { id: "s", position: path[0]!, label: "A", color: "#0B2141" },
              { id: "e", position: path[path.length - 1]!, label: "B", color: "#1F9D74" },
              ...j.events.map((e: any) => ({ id: e.id, position: toLatLng(e.x, e.y), label: "!", color: e.type === "speeding" ? "#E59A0B" : "#F05A50", size: "sm" as const, title: EVENT_LABEL[e.type] })),
            ]}
          />
        </Card>
        <Card>
          <CardTitle>Driving events</CardTitle>
          {j.events.length === 0 ? (
            <p className="text-sm text-muted-foreground">No harsh braking, speeding or phone use on this journey.</p>
          ) : (
            <ul className="space-y-4">
              {j.events.map((e: any) => (
                <li key={e.id} className="border-b pb-4 last:border-0">
                  <div className="flex items-center justify-between"><p className="text-sm font-medium">{EVENT_LABEL[e.type]}</p><Pill tone={e.sev === "High" ? "danger" : e.sev === "Medium" ? "warning" : "muted"}>{e.sev}</Pill></div>
                  <p className="mt-1 text-xs text-muted-foreground">{time(e.ts)} · {e.road}</p>
                  <p className="tnum mt-1 text-xs">{e.speed} mph in a {e.limit} mph zone</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

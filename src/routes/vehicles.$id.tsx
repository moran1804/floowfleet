import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PlaceTag } from "@/lib/places";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader, Pill, Stat, Table, Score, ScoreBoard, MobileRow } from "@/components/ff";
import { FleetMap, TONE_HEX } from "@/components/FleetMap";
import { vehicleById, driverById, STATUS, SRC, toLatLng, vehicleMonth, vehicleScore, mi, journeys, dayLabel, time, placeName, dateLong, daysUntil, VEHICLE_DATA } from "@/data/fleet";

export const Route = createFileRoute("/vehicles/$id")({
  loader: ({ params }) => {
    const v = vehicleById(params.id);
    if (!v) throw notFound();
    return { reg: v.reg as string, model: `${v.make} ${v.model}` };
  },
  head: ({ loaderData }) => (loaderData ? seo(loaderData.reg, `Location, journeys and maintenance for ${loaderData.model} ${loaderData.reg}.`) : { meta: [{ title: "Vehicle not found" }] }),
  component: VehicleDetail,
});

function VehicleDetail() {
  const { id } = Route.useParams();
  const v = vehicleById(id)!;
  const d = driverById(v.driver);
  const st = STATUS[v.status];
  const m = vehicleMonth(v);
  const vs = vehicleScore(v.id);
  const vd = VEHICLE_DATA[v.id];
  const js = journeys.filter((j) => j.v === v.id).slice(0, 8);
  return (
    <>
      <Link to="/vehicles" className="mb-4 inline-block text-xs text-muted-foreground hover:text-foreground">← Vehicles</Link>
      <PageHeader eyebrow={`${v.make} ${v.model} · ${v.fuel} ${v.type}`} title={v.reg} sub={`Driven by ${d.name} · ${v.odo.toLocaleString("en-GB")} miles on the clock`} right={<Pill tone={st.tone} dot>{st.label}</Pill>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Miles (30 days)" value={Math.round(m.miles).toLocaleString("en-GB")} hint={`${Math.round((m.business / (m.miles || 1)) * 100)}% business`} />
        <Stat label="Journeys (30 days)" value={m.journeys} />
        <Stat label="Odometer" value={v.odo.toLocaleString("en-GB")} hint="miles" />
        <Stat label={v.fuel === "Electric" ? "Efficiency" : "Average mpg"} value={v.fuel === "Electric" ? `${v.effBase} mi/kWh` : v.effBase} hint={v.effTrend < 0 ? `${v.effTrend}% vs usual — check idling` : "In line with usual"} tone={v.effTrend < -5 ? "danger" : "muted"} />
      </div>
      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-2xl">Vehicle score</h2>
          <span className="text-xs text-muted-foreground">Last 30 days · {vs.journeys} journeys, weighted by miles</span>
        </div>
        <ScoreBoard s={vs} title="Overall score" compact />
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-2 lg:col-span-2">
          <p className="px-3 pb-2 pt-2 text-sm font-semibold">{v.status === "driving" ? "Live location" : "Last known location"} <span className="font-normal text-muted-foreground">· {v.loc}</span> <PlaceTag x={v.x} y={v.y} /></p>
          <FleetMap className="h-80" markers={[{ id: v.id, position: toLatLng(v.x, v.y), label: d.ini, color: TONE_HEX[st.tone], size: "lg" }]} />
        </Card>
        <Card>
          <CardTitle>Connection</CardTitle>
          <dl className="space-y-3 text-sm">
            <Row k="Method" v={SRC[v.conn.method]} />
            <Row k="Device" v={v.conn.id} />
            <Row k="Last data" v={v.conn.last} />
            {v.conn.battery && <Row k="Power" v={v.conn.battery} />}
            <Row k="Activated" v={dateLong(v.conn.activated)} />
          </dl>
          <CardTitle>Compliance</CardTitle>
          <dl className="space-y-3 text-sm">
            {[["MOT", v.mot], ["Service", v.service], ["Road tax", v.tax], ["Insurance", v.ins]].map(([k, date]) => {
              const n = daysUntil(date);
              return <Row key={k} k={k} v={<span className={n <= 30 ? "font-medium text-danger" : ""}>{dateLong(date)}</span>} />;
            })}
          </dl>
        </Card>
      </div>
      {vd && (
        <Card className="mt-6">
          <CardTitle right={<Pill tone="primary" dot>Live from {vd.source}</Pill>}>Vehicle data</CardTitle>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {vd.items.map((x) => (
              <div key={x.k} className="rounded-xl border p-3">
                <p className="text-xs text-muted-foreground">{x.k}</p>
                <p className={`mt-1 text-sm font-semibold ${x.tone === "danger" ? "text-danger" : x.tone === "warning" ? "text-warning" : x.tone === "success" ? "text-success" : ""}`}>{x.v}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
      <Card className="mt-6">
        <CardTitle right={<Link to="/journeys" search={{ vehicle: v.id }} className="text-xs font-medium text-primary">View all {v.reg} journeys →</Link>}>Recent journeys</CardTitle>
        <Table
          mobile={js.map((j) => (
            <Link key={j.id} to="/journeys/$id" params={{ id: j.id }} className="block">
              <MobileRow title={`${dayLabel(j.ts)} · ${time(j.ts)}`} sub={`${placeName(j.from)} → ${placeName(j.to)}`} meta={<><span className="tnum">{mi(j.dist)}</span><Pill tone={j.cls === "Business" ? "primary" : "muted"}>{j.cls}</Pill></>} right={<Score value={j.score} size={40} />} />
            </Link>
          ))}
          head={["When", "Route", "Distance", "Type", "Score"]}>
          {js.map((j) => (
            <tr key={j.id}>
              <td><Link to="/journeys/$id" params={{ id: j.id }} className="font-medium hover:text-primary">{dayLabel(j.ts)} · {time(j.ts)}</Link></td>
              <td className="text-muted-foreground">{placeName(j.from)} → {placeName(j.to)}</td>
              <td className="tnum">{mi(j.dist)}</td>
              <td><Pill tone={j.cls === "Business" ? "primary" : "muted"}>{j.cls}</Pill></td>
              <td><Score value={j.score} size={32} /></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b pb-3 last:mb-6 last:border-0">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}

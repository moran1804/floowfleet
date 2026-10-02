import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader, Pill, Stat, Table, MobileRow } from "@/components/ff";
import { FleetMap } from "@/components/FleetMap";
import { events, drivers, driverById, vehicleById, EVENT_LABEL, toLatLng, dayLabel, time, NOW, DAY } from "@/data/fleet";

export const Route = createFileRoute("/safety")({
  head: () => seo("Safety", "Fleet risk insights: speeding, harsh braking and where events happen most."),
  component: Safety,
});

function Safety() {
  const month = events.filter((e) => e.ts > NOW - 30 * DAY);
  const byType = Object.keys(EVENT_LABEL).map((k) => ({ k: EVENT_LABEL[k].replace("Harsh ", ""), n: month.filter((e) => e.type === k).length }));
  const avg = Math.round(drivers.reduce((s, d) => s + d.score, 0) / drivers.length);
  return (
    <>
      <PageHeader eyebrow="Last 30 days" title="Safety" sub="Most events happen on the A653 Dewsbury Road between 4 pm and 6 pm. One driver accounts for nearly half." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Fleet score" value={avg} hint="↑ 2 this month" tone="success" />
        <Stat label="Events" value={month.length} />
        <Stat label="High severity" value={month.filter((e) => e.sev === "High").length} tone="danger" hint="Needs a conversation" />
        <Stat label="Needs coaching" value={drivers.filter((d) => d.score < 70).length} hint="Liam Smith" tone="warning" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="p-2 lg:col-span-3">
          <p className="px-3 pb-2 pt-2 text-sm font-semibold">Where events happen</p>
          <FleetMap className="h-[380px]" markers={month.map((e) => ({ id: e.id, position: toLatLng(e.x, e.y), color: e.sev === "High" ? "#F05A50" : "#E59A0B", size: "sm" as const, title: EVENT_LABEL[e.type] }))} />
        </Card>
        <Card className="lg:col-span-2">
          <CardTitle>Events by type</CardTitle>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={byType} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="k" axisLine={false} tickLine={false} width={90} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                <Tooltip cursor={{ fill: "var(--secondary)" }} />
                <Bar dataKey="n" fill="var(--primary)" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <Card className="mt-6">
        <CardTitle>Recent events</CardTitle>
        <Table
          mobile={month.slice(0, 15).map((e) => (
            <Link key={e.id} to="/journeys/$id" params={{ id: e.j }} className="block">
              <MobileRow
                title={EVENT_LABEL[e.type]}
                sub={`${dayLabel(e.ts)} · ${time(e.ts)} · ${driverById(e.d)?.name} · ${vehicleById(e.v)?.reg}`}
                meta={<><span>{e.road}</span><span className="tnum">{e.speed} / {e.limit} mph</span></>}
                right={<Pill tone={e.sev === "High" ? "danger" : e.sev === "Medium" ? "warning" : "muted"}>{e.sev}</Pill>}
              />
            </Link>
          ))}
          head={["When", "Event", "Driver", "Vehicle", "Road", "Speed", "Severity"]}>
          {month.slice(0, 15).map((e) => (
            <tr key={e.id}>
              <td><Link to="/journeys/$id" params={{ id: e.j }} className="font-medium hover:text-primary">{dayLabel(e.ts)} · {time(e.ts)}</Link></td>
              <td>{EVENT_LABEL[e.type]}</td>
              <td><Link to="/drivers/$id" params={{ id: e.d }} className="hover:text-primary">{driverById(e.d)?.name}</Link></td>
              <td className="text-muted-foreground">{vehicleById(e.v)?.reg}</td>
              <td className="text-muted-foreground">{e.road}</td>
              <td className="tnum">{e.speed} / {e.limit}</td>
              <td><Pill tone={e.sev === "High" ? "danger" : e.sev === "Medium" ? "warning" : "muted"}>{e.sev}</Pill></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}

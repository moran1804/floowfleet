import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, AlertTriangle, Wrench, ShieldAlert } from "lucide-react";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader, Pill, Stat, Avatar, Score } from "@/components/ff";
import { FleetMap, TONE_HEX } from "@/components/FleetMap";
import { vehicles, drivers, driverById, issues, STATUS, toLatLng, journeysSince, milesFor, DAY, vehicleMonth, gbp, compliance, events, NOW, EVENT_LABEL, vehicleById, time, journeys, milesFor as milesOf } from "@/data/fleet";

export const Route = createFileRoute("/")({
  head: () => seo("Today", "Your fleet at a glance: where vehicles are, what needs attention and what it's costing."),
  component: Today,
});

function Today() {
  const navigate = useNavigate();
  const moving = vehicles.filter((v) => v.status === "driving").length;
  const weekMiles = milesFor(journeysSince(7 * DAY));
  const monthCost = vehicles.reduce((s, v) => s + vehicleMonth(v).total, 0);
  const avgScore = Math.round(drivers.reduce((s, d) => s + d.score, 0) / drivers.length);
  const due = compliance().filter((c) => c.days <= 30);
  const todayEvents = events.filter((e) => e.ts > new Date(NOW).setHours(0, 0, 0, 0));

  const actions = [
    ...issues.map((i) => ({ key: i.id, icon: AlertTriangle, tone: i.sev === "red" ? "danger" : "warning", title: i.kind, sub: `${vehicleById(i.v).reg} · ${i.action}`, to: "/connections" as const })),
    ...due.map((c) => ({ key: c.v.id + c.kind, icon: Wrench, tone: c.days <= 14 ? "danger" : "warning", title: `${c.kind} due in ${c.days} days`, sub: `${c.v.reg} · ${c.v.make} ${c.v.model}`, to: "/maintenance" as const })),
    ...(todayEvents.length ? [{ key: "ev", icon: ShieldAlert, tone: "warning", title: `${todayEvents.length} driving events today`, sub: `Mostly ${driverById(todayEvents[0].d)?.name} · ${EVENT_LABEL[todayEvents[0].type]} at ${time(todayEvents[0].ts)}`, to: "/safety" as const }] : []),
  ];

  return (
    <>
      <PageHeader eyebrow="Good morning, Mike" title="Here's your fleet today" sub="Two things need you before lunch. Everything else is running smoothly." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="On the road now" value={`${moving} of ${vehicles.length}`} hint="2 at customer sites" />
        <Stat label="Miles this week" value={Math.round(weekMiles).toLocaleString("en-GB")} hint="↑ 6% on last week" tone="muted" />
        <Stat label="Est. cost this month" value={gbp(monthCost)} hint="Fuel, lease, insurance, tax" />
        <Stat label="Fleet safety score" value={avgScore} hint="↑ 2 points this month" tone="success" />
      </div>

      <FleetScores />

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardTitle right={<span className="text-xs text-muted-foreground">{actions.length} items</span>}>To deal with today</CardTitle>
          <ul className="-mx-2 flex flex-col">
            {actions.slice(0, 7).map((a) => (
              <li key={a.key}>
                <Link to={a.to} className="group flex items-start gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-secondary">
                  <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${a.tone === "danger" ? "bg-danger/10 text-danger" : "bg-warning/15 text-warning"}`}>
                    <a.icon className="size-4" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{a.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{a.sub}</span>
                  </span>
                  <ArrowRight className="mt-2 size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-2 lg:col-span-3">
          <div className="flex items-center justify-between px-3 pb-2 pt-2">
            <h2 className="text-sm font-semibold">Where your vehicles are</h2>
            <Link to="/map" className="text-xs font-medium text-primary">Open live map →</Link>
          </div>
          <FleetMap
            className="h-[380px]"
            markers={vehicles.map((v) => ({
              id: v.id,
              position: toLatLng(v.x, v.y),
              label: driverById(v.driver)?.ini,
              color: TONE_HEX[STATUS[v.status].tone],
              title: v.reg,
              onClick: () => navigate({ to: "/vehicles/$id", params: { id: v.id } }),
            }))}
          />
        </Card>
      </div>

      <Card className="mt-6">
        <CardTitle right={<Link to="/vehicles" className="text-xs font-medium text-primary">All vehicles →</Link>}>Vehicles</CardTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => {
            const d = driverById(v.driver);
            const st = STATUS[v.status];
            return (
              <Link key={v.id} to="/vehicles/$id" params={{ id: v.id }} className="flex items-center gap-3 rounded-xl border p-3 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]">
                <Avatar ini={d.ini} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{v.reg} <span className="font-normal text-muted-foreground">· {v.model}</span></p>
                  <p className="truncate text-xs text-muted-foreground">{v.loc}</p>
                </div>
                <Pill tone={st.tone} dot>{v.status === "driving" ? `${v.speed} mph` : st.label}</Pill>
              </Link>
            );
          })}
        </div>
      </Card>
    </>
  );
}

function FleetScores() {
  const avg = (k: string) => Math.round(drivers.reduce((s, d) => s + d.sub[k], 0) / drivers.length);
  const overall = Math.round(drivers.reduce((s, d) => s + d.score, 0) / drivers.length);
  const subs = [
    { label: "Mobile use", value: avg("distraction") },
    { label: "Smooth driving", value: Math.round((avg("braking") + avg("accel")) / 2) },
    { label: "Speed", value: avg("speed") },
    { label: "Cornering", value: avg("corner") },
    { label: "Braking", value: avg("braking") },
  ];
  const mins = journeys.reduce((s, j) => s + j.dur, 0);
  const facts = [
    { k: "Scored journeys", v: journeys.length.toLocaleString("en-GB") },
    { k: "Distance driven", v: `${Math.round(milesOf(journeys)).toLocaleString("en-GB")} miles` },
    { k: "Time spent driving", v: `${Math.floor(mins / 60)}h ${mins % 60}m` },
    { k: "Drivers scored", v: String(drivers.length) },
  ];
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="font-display text-2xl">Fleet policy score</h2>
        <span className="text-xs text-muted-foreground">Period: <span className="font-medium text-foreground">Last 30 days</span></span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(260px,1fr)_3fr]">
        <Card className="flex flex-col items-center justify-center gap-3 py-8">
          <Score value={overall} size={168} />
          <p className="text-sm font-medium">Overall</p>
          <Pill tone="success">↑ 2 points this month</Pill>
        </Card>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
            {subs.map((s) => (
              <Card key={s.label} className="flex flex-col items-center gap-3 py-6 transition-all hover:-translate-y-0.5">
                <Score value={s.value} size={92} />
                <p className="whitespace-nowrap text-center text-sm text-muted-foreground">{s.label}</p>
              </Card>
            ))}
          </div>
          <Card className="grid grid-cols-2 gap-x-8 gap-y-3 py-4 md:grid-cols-4">
            {facts.map((f) => (
              <div key={f.k}>
                <p className="text-xs text-muted-foreground">{f.k}</p>
                <p className="tnum mt-1 text-sm font-semibold">{f.v}</p>
              </div>
            ))}
          </Card>
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <Link to="/journeys" className="inline-flex items-center gap-1 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-navy-foreground transition-colors hover:bg-navy/90">View journeys <ArrowRight className="size-4" /></Link>
      </div>
    </section>
  );
}

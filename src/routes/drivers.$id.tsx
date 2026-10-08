import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Area, AreaChart, Line, ComposedChart, Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, ReferenceLine } from "recharts";
import { format, parseISO, startOfDay, endOfDay, subDays, differenceInCalendarDays } from "date-fns";
import { TrendingUp, TrendingDown, Minus, Lightbulb, AlertTriangle, Moon, Phone, Award } from "lucide-react";
import { seo } from "@/lib/seo";
import { Card, CardTitle, Score, Avatar, Pill, ScoreBoard } from "@/components/ff";
import { DateRangePicker } from "@/components/DateRangePicker";
import { driverById, vehicleById, journeys, aggregate, NOW, DAY, SCORE_KEYS, SCORE_LABEL, EVENT_LABEL, placeName, dayLabel, time, mi, scoreTone, type ScoreKey } from "@/data/fleet";

export const Route = createFileRoute("/drivers/$id")({
  validateSearch: (s: Record<string, unknown>): { from?: string; to?: string } => ({
    ...(typeof s["from"] === "string" ? { from: s["from"] } : {}),
    ...(typeof s["to"] === "string" ? { to: s["to"] } : {}),
  }),
  loader: ({ params }) => {
    const d = driverById(params.id);
    if (!d) throw notFound();
    return { name: d.name as string };
  },
  head: ({ loaderData }) => (loaderData ? seo(`${loaderData.name} · Driver dashboard`, `Driving score, insights and journeys for ${loaderData.name}.`) : { meta: [{ title: "Driver not found" }] }),
  component: DriverDetail,
});

const iso = (d: Date) => format(d, "yyyy-MM-dd");
const toneBg = (s: number) => ({ success: "bg-success", warning: "bg-warning", danger: "bg-danger" })[scoreTone(s) as "success"];

function DriverDetail() {
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/drivers/$id" });
  const [metric, setMetric] = useState<"overall" | ScoreKey>("overall");
  const d = driverById(id)!;
  const today = new Date(NOW);
  const parse = (v: string | undefined, def: Date) => { const x = v ? parseISO(v) : def; return isNaN(x.getTime()) ? def : x; };
  const from = startOfDay(parse(search.from, subDays(today, 29)));
  const to = endOfDay(parse(search.to, today));
  const setRange = (f: Date, t: Date) => navigate({ search: { from: iso(f), to: iso(t) } });

  const inRange = journeys.filter((j) => j.ts >= from.getTime() && j.ts <= to.getTime());
  const mine = inRange.filter((j) => j.d === id).sort((a, b) => b.ts - a.ts);
  const s = aggregate(mine);
  const fleet = aggregate(inRange);
  const spanMs = to.getTime() - from.getTime();
  const prev = aggregate(journeys.filter((j) => j.d === id && j.ts >= from.getTime() - spanMs && j.ts < from.getTime()));
  const delta = prev.journeys && s.journeys ? s.overall - prev.overall : null;

  const evs = mine.flatMap((j) => j.events.map((e: any) => ({ ...e, ts: j.ts })));
  const per100 = s.journeys ? (evs.length / s.miles) * 100 : 0;
  const byType = Object.entries(evs.reduce((m: Record<string, number>, e) => ((m[e.type] = (m[e.type] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
  const high = evs.filter((e) => e.sev === "High").length;
  const night = mine.filter((j) => { const h = new Date(j.ts).getHours(); return h >= 21 || h < 6; });
  const business = mine.filter((j) => j.cls === "Business").length;
  const vehiclesUsed = [...new Set(mine.map((j) => j.v))].map((v) => ({ v: vehicleById(v), n: mine.filter((j) => j.v === v).length }));

  // Trend: per day for ≤45 days, otherwise every 3 days
  const days = differenceInCalendarDays(to, from) + 1;
  const bucket = days > 45 ? 3 : 1;
  const pick = (a: ReturnType<typeof aggregate>) => (metric === "overall" ? a.overall : a.subs[metric]);
  // Rolling 7-day score per point so the line spans the whole range and still moves day to day
  const allMine = journeys.filter((j) => j.d === id);
  const roll = (list: typeof journeys, t: number) => { const a = aggregate(list.filter((j) => j.ts >= t - 6 * DAY && j.ts < t + bucket * DAY)); return a.journeys ? pick(a) : null; };
  const trend: { label: string; score: number | null; fleet: number | null }[] = [];
  for (let t = from.getTime(); t <= to.getTime(); t += bucket * DAY) {
    trend.push({ label: format(new Date(t), "d MMM"), score: roll(allMine, t), fleet: roll(journeys, t) });
  }
  // Fill any remaining gaps (e.g. weekend-only drivers) so the line runs edge to edge
  let last: number | null = trend.find((p) => p.score !== null)?.score ?? null;
  for (const p of trend) { if (p.score === null) p.score = last; else last = p.score; }
  const hours = Array.from({ length: 24 }, (_, h) => ({ h: `${h}`, n: mine.filter((j) => new Date(j.ts).getHours() === h).length }));

  const ranked = [...SCORE_KEYS].sort((a, b) => s.subs[b] - s.subs[a]);
  const best = ranked[0] as ScoreKey, worst = ranked[ranked.length - 1] as ScoreKey;
  const insights: { icon: any; tone: string; text: string }[] = [];
  if (s.journeys) {
    insights.push({ icon: Award, tone: "text-success", text: `Strongest at ${SCORE_LABEL[best].toLowerCase()} (${s.subs[best]}), ${s.subs[best] - fleet.subs[best] >= 0 ? `${s.subs[best] - fleet.subs[best]} points above` : `${fleet.subs[best] - s.subs[best]} below`} the fleet.` });
    insights.push({ icon: Lightbulb, tone: "text-warning", text: `Biggest opportunity is ${SCORE_LABEL[worst].toLowerCase()} (${s.subs[worst]}). Lifting it to ${Math.min(100, s.subs[worst] + 10)} would raise the overall score by about ${Math.round(10 / SCORE_KEYS.length)} points.` });
    if (delta !== null) insights.push({ icon: delta >= 0 ? TrendingUp : TrendingDown, tone: delta >= 0 ? "text-success" : "text-danger", text: delta === 0 ? "Score is steady compared with the previous period." : `Score is ${delta > 0 ? "up" : "down"} ${Math.abs(delta)} points on the previous ${days} days.` });
    if (byType[0]) insights.push({ icon: AlertTriangle, tone: "text-danger", text: `Most common event: ${EVENT_LABEL[byType[0][0]] ?? byType[0][0]} (${byType[0][1]}×). ${per100.toFixed(1)} events per 100 miles vs ${((inRange.reduce((n, j) => n + j.events.length, 0) / fleet.miles) * 100).toFixed(1)} fleet-wide.` });
    else insights.push({ icon: Award, tone: "text-success", text: "No safety events in this period — great driving." });
    if (night.length) insights.push({ icon: Moon, tone: "text-primary", text: `${night.length} of ${s.journeys} journeys were at night (9pm–6am), when risk is higher.` });
    if (s.subs.distraction < 80) insights.push({ icon: Phone, tone: "text-warning", text: "Phone handling is pulling the score down — consider enabling Do Not Disturb While Driving." });
  }

  const first = d.name.split(" ")[0];

  return (
    <>
      <Link to="/drivers" className="mb-4 inline-block text-xs text-muted-foreground hover:text-foreground">← Drivers</Link>

      <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar ini={d.ini} className="size-12 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{d.role} · Driver dashboard</p>
            <h1 className="truncate font-display text-3xl">{d.name}</h1>
            <p className="text-sm text-muted-foreground">{d.phone}</p>
          </div>
        </div>
        <DateRangePicker from={from} to={to} onChange={setRange} />
      </div>


      {s.journeys > 0 && <div className="mb-6"><ScoreBoard s={s} title="Overall score" note={`${s.journeys} journeys · weighted by miles`} /></div>}

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {[
          ["Journeys", s.journeys],
          ["Miles", Math.round(s.journeys ? s.miles : 0).toLocaleString("en-GB")],
          ["Drive time", `${Math.floor(s.minutes / 60)}h ${s.minutes % 60}m`],
          ["Safety events", evs.length, high ? `${high} high severity` : "None high"],
          ["Events / 100 mi", per100.toFixed(1)],
          ["Business", s.journeys ? `${Math.round((business / s.journeys) * 100)}%` : "–", `${s.journeys - business} private`],
        ].map(([l, v, h]) => (
          <Card key={l as string} className="p-4">
            <p className="text-xs text-muted-foreground">{l}</p>
            <p className="tnum mt-1 font-display text-2xl">{v}</p>
            {h && <p className="text-xs text-muted-foreground">{h}</p>}
          </Card>
        ))}
      </div>

      {!s.journeys ? (
        <Card><p className="py-10 text-center text-sm text-muted-foreground">No journeys for {first} in this period. Try a wider date range.</p></Card>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-3 [&>*]:min-w-0">
            <Card className="lg:col-span-2">
              <CardTitle right={<span className="text-xs text-muted-foreground">{bucket === 1 ? "Daily" : "Every 3 days"} · rolling 7-day</span>}>Score trend</CardTitle>
              <div className="-mt-1 mb-3 flex flex-wrap gap-1.5">
                {(["overall", ...SCORE_KEYS] as const).map((k) => (
                  <button key={k} onClick={() => setMetric(k)} className={`rounded-full border px-3 py-1 text-xs transition-colors ${metric === k ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>
                    {k === "overall" ? "Overall" : SCORE_LABEL[k]}
                  </button>
                ))}
              </div>
              <div className="h-60">
                <ResponsiveContainer>
                  <ComposedChart data={trend}>
                    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--primary)" stopOpacity={0.25} /><stop offset="1" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
                    <XAxis dataKey="label" axisLine={false} tickLine={false} minTickGap={24} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <YAxis domain={[(m: number) => Math.max(0, Math.floor((m - 4) / 5) * 5), (m: number) => Math.min(100, Math.ceil((m + 4) / 5) * 5)]} allowDecimals={false} axisLine={false} tickLine={false} width={28} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    <Line type="linear" dataKey="fleet" name="Fleet average" connectNulls stroke="var(--muted-foreground)" strokeDasharray="4 4" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                    <Area type="linear" isAnimationActive={false} dataKey="score" name={metric === "overall" ? "Score" : SCORE_LABEL[metric]} connectNulls stroke="var(--primary)" strokeWidth={2} fill="url(#g)" dot={{ r: 2.5, fill: "var(--primary)", strokeWidth: 0 }} activeDot={{ r: 4 }} />

                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex justify-center flex-wrap items-center gap-4 text-xs">
                <span className="flex items-center gap-2 font-medium"><span className="flex items-center"><span className="h-0.5 w-3 bg-primary" /><span className="size-2 rounded-full bg-primary" /><span className="h-0.5 w-3 bg-primary" /></span>{first}{metric === "overall" ? "" : ` · ${SCORE_LABEL[metric]}`}</span>
                <span className="flex items-center gap-2 text-muted-foreground"><span className="w-8 border-t-2 border-dashed border-muted-foreground" />Fleet average</span>
              </div>
            </Card>
            <Card>
              <CardTitle right={<span className="text-xs text-muted-foreground">vs fleet</span>}>Score breakdown</CardTitle>
              <ul className="space-y-4">
                {SCORE_KEYS.map((k) => {
                  const v = s.subs[k], f = fleet.subs[k], diff = v - f;
                  return (
                    <li key={k}>
                      <div className="mb-1.5 flex justify-between text-sm">
                        <span>{SCORE_LABEL[k]}</span>
                        <span className="tnum font-medium">{v} <span className={`text-xs ${diff >= 0 ? "text-success" : "text-danger"}`}>{diff >= 0 ? "+" : ""}{diff}</span></span>
                      </div>
                      <div className="relative h-2 rounded-full bg-muted">
                        <div className={`h-full rounded-full ${toneBg(v)}`} style={{ width: `${v}%` }} />
                        <div className="absolute -top-0.5 h-3 w-0.5 rounded bg-foreground/60" style={{ left: `${f}%` }} title={`Fleet ${f}`} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3 [&>*]:min-w-0">
            <Card className="lg:col-span-2">
              <CardTitle>Insights</CardTitle>
              <ul className="grid gap-3 sm:grid-cols-2">
                {insights.map((i, n) => (
                  <li key={n} className="flex gap-3 rounded-xl bg-secondary/60 p-3.5">
                    <i.icon className={`mt-0.5 size-4 shrink-0 ${i.tone}`} />
                    <p className="text-sm leading-relaxed">{i.text}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-5 grid gap-6 border-t pt-5 sm:grid-cols-2">
                <div><p className="mb-2 text-xs font-medium text-success">Strengths</p><ul className="space-y-1.5 text-sm">{d.strengths.map((x: string) => <li key={x}>{x}</li>)}</ul></div>
                <div><p className="mb-2 text-xs font-medium text-warning">To improve</p><ul className="space-y-1.5 text-sm">{d.improve.map((x: string) => <li key={x}>{x}</li>)}</ul></div>
              </div>
            </Card>
            <Card>
              <CardTitle right={<span className="text-xs text-muted-foreground">{evs.length} total</span>}>Safety events</CardTitle>
              {byType.length === 0 ? <p className="text-sm text-muted-foreground">No events in this period.</p> : (
                <ul className="space-y-3">
                  {byType.map(([t, n]) => (
                    <li key={t}>
                      <div className="mb-1 flex justify-between text-sm"><span>{EVENT_LABEL[t] ?? t}</span><span className="tnum font-medium">{n}</span></div>
                      <div className="h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-danger/80" style={{ width: `${(n / (byType[0]![1] as number)) * 100}%` }} /></div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3 [&>*]:min-w-0">
            <Card className="lg:col-span-2">
              <CardTitle right={<span className="text-xs text-muted-foreground">Journeys started by hour</span>}>When {first} drives</CardTitle>
              <div className="h-44">
                <ResponsiveContainer>
                  <BarChart data={hours}>
                    <XAxis dataKey="h" axisLine={false} tickLine={false} interval={2} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={24} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <Tooltip />
                    <Bar dataKey="n" name="Journeys" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card>
              <CardTitle>Vehicles driven</CardTitle>
              <ul className="space-y-2">
                {vehiclesUsed.map(({ v, n }) => v && (
                  <li key={v.id}>
                    <Link to="/vehicles/$id" params={{ id: v.id }} className="flex items-center justify-between rounded-lg p-2 hover:bg-secondary">
                      <span><span className="block text-sm font-medium">{v.reg}</span><span className="text-xs text-muted-foreground">{v.make} {v.model}</span></span>
                      <Pill tone="muted">{n} trips</Pill>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <Card className="mt-6">
            <CardTitle right={<span className="text-xs text-muted-foreground">{mine.length} in period</span>}>Recent journeys</CardTitle>
            <ul className="-mx-2 divide-y">
              {mine.slice(0, 8).map((j) => (
                <li key={j.id}>
                  <Link to="/journeys/$id" params={{ id: j.id }} className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-secondary/60">
                    <Score value={j.score} size={38} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{placeName(j.from)} → {placeName(j.to)}</span>
                      <span className="block text-xs text-muted-foreground">{dayLabel(j.ts)} · {time(j.ts)} · {vehicleById(j.v)?.reg}</span>
                    </span>
                    <span className="tnum hidden text-sm text-muted-foreground sm:block">{mi(j.dist)} · {j.dur} min</span>
                    {j.events.length > 0 && <Pill tone="warning">{j.events.length}</Pill>}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </>
  );
}

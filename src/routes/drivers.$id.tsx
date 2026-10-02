import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { toast } from "sonner";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader, Score, Btn } from "@/components/ff";
import { driverById } from "@/data/fleet";

export const Route = createFileRoute("/drivers/$id")({
  loader: ({ params }) => {
    const d = driverById(params.id);
    if (!d) throw notFound();
    return { name: d.name as string };
  },
  head: ({ loaderData }) => (loaderData ? seo(loaderData.name, `Driving score, strengths and coaching for ${loaderData.name}.`) : { meta: [{ title: "Driver not found" }] }),
  component: DriverDetail,
});

const SUB: Record<string, string> = { speed: "Speed", braking: "Braking", accel: "Acceleration", corner: "Cornering", distraction: "Phone use" };

function DriverDetail() {
  const { id } = Route.useParams();
  const d = driverById(id)!;
  const [msg, setMsg] = useState("");
  const series = d.series.map((s: number, i: number) => ({ w: `W${i + 1}`, s }));
  return (
    <>
      <Link to="/drivers" className="mb-4 inline-block text-xs text-muted-foreground hover:text-foreground">← Drivers</Link>
      <PageHeader eyebrow={d.role} title={d.name} sub={d.phone} right={<Score value={d.score} size={72} />} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle>Score over 8 weeks</CardTitle>
          <div className="h-56">
            <ResponsiveContainer>
              <AreaChart data={series}>
                <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--primary)" stopOpacity={0.2} /><stop offset="1" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
                <XAxis dataKey="w" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <YAxis domain={[40, 100]} axisLine={false} tickLine={false} width={28} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <Tooltip />
                <Area dataKey="s" stroke="var(--primary)" strokeWidth={2} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardTitle>Breakdown</CardTitle>
          <ul className="space-y-4">
            {Object.entries(d.sub).map(([k, v]: any) => (
              <li key={k}>
                <div className="mb-1.5 flex justify-between text-sm"><span>{SUB[k]}</span><span className="tnum font-medium">{v}</span></div>
                <div className="h-1.5 rounded-full bg-muted"><div className={`h-full rounded-full ${v >= 85 ? "bg-success" : v >= 70 ? "bg-warning" : "bg-danger"}`} style={{ width: `${v}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle>Recommendation</CardTitle>
          <p className="text-sm leading-relaxed">{d.rec}</p>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div><p className="mb-2 text-xs font-medium text-success">Strengths</p><ul className="space-y-1.5 text-sm">{d.strengths.map((s: string) => <li key={s}>{s}</li>)}</ul></div>
            <div><p className="mb-2 text-xs font-medium text-warning">To improve</p><ul className="space-y-1.5 text-sm">{d.improve.map((s: string) => <li key={s}>{s}</li>)}</ul></div>
          </div>
        </Card>
        <Card>
          <CardTitle>Send a coaching note</CardTitle>
          {d.coach.map((c: any) => <p key={c.date} className="mb-3 rounded-lg bg-secondary p-3 text-xs"><span className="text-muted-foreground">{c.date}</span><br />{c.msg}</p>)}
          <textarea value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={`A friendly note to ${d.name.split(" ")[0]}…`} className="h-24 w-full resize-none rounded-lg border bg-background p-3 text-sm outline-none focus:border-primary" />
          <Btn className="mt-3 w-full" onClick={() => { toast.success(`Note sent to ${d.name}`); setMsg(""); }}>Send note</Btn>
        </Card>
      </div>
    </>
  );
}

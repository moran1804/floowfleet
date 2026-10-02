import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader, Stat, Table } from "@/components/ff";
import { vehicles, vehicleMonth, gbp, DIESEL_PER_LITRE } from "@/data/fleet";

export const Route = createFileRoute("/costs")({
  head: () => seo("Costs", "Estimated fuel and running costs per vehicle, with cost per mile and savings ideas."),
  component: Costs,
});

function Costs() {
  const rows = vehicles.map((v) => ({ v, m: vehicleMonth(v) }));
  const total = rows.reduce((s, r) => s + r.m.total, 0);
  const fuel = rows.reduce((s, r) => s + r.m.fuel, 0);
  const miles = rows.reduce((s, r) => s + r.m.miles, 0);
  const chart = rows.map(({ v, m }) => ({ reg: v.reg, Fuel: Math.round(m.fuel), Lease: m.lease, Insurance: m.insurance, Other: m.tax + m.maintenance }));
  return (
    <>
      <PageHeader eyebrow="Last 30 days · estimated" title="Costs" sub={`Diesel at £${DIESEL_PER_LITRE.toFixed(2)}/litre, home charging at 28p/kWh. Fixed costs from your vehicle settings.`} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total running cost" value={gbp(total)} />
        <Stat label="Fuel & charging" value={gbp(fuel)} hint={`${Math.round((fuel / total) * 100)}% of total`} />
        <Stat label="Cost per mile" value={gbp(total / miles, 2)} />
        <Stat label="Possible saving" value={gbp(64)} hint="Cut idling in YK24 FLE" tone="success" />
      </div>
      <Card className="mt-6">
        <CardTitle>Monthly cost by vehicle</CardTitle>
        <div className="h-80">
          <ResponsiveContainer>
            <BarChart data={chart}>
              <XAxis dataKey="reg" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
              <YAxis axisLine={false} tickLine={false} width={44} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickFormatter={(n) => `£${n}`} />
              <Tooltip cursor={{ fill: "var(--secondary)" }} formatter={(n: number) => gbp(n)} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Fuel" stackId="a" fill="var(--chart-1)" />
              <Bar dataKey="Lease" stackId="a" fill="var(--chart-2)" />
              <Bar dataKey="Insurance" stackId="a" fill="var(--chart-3)" />
              <Bar dataKey="Other" stackId="a" fill="var(--chart-5)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card className="mt-6">
        <CardTitle>Breakdown</CardTitle>
        <Table head={["Vehicle", "Miles", "Fuel", "Lease", "Insurance", "Tax", "Maintenance", "Total", "Per mile"]}>
          {rows.map(({ v, m }) => (
            <tr key={v.id} className="tnum">
              <td className="font-medium">{v.reg}</td>
              <td>{Math.round(m.miles)}</td>
              <td>{gbp(m.fuel)}</td>
              <td>{gbp(m.lease)}</td>
              <td>{gbp(m.insurance)}</td>
              <td>{gbp(m.tax)}</td>
              <td>{gbp(m.maintenance)}</td>
              <td className="font-semibold">{gbp(m.total)}</td>
              <td>{gbp(m.perMile, 2)}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}

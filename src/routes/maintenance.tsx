import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader, Pill, Table, Btn, MobileRow } from "@/components/ff";
import { compliance, dateLong, issues, vehicleById } from "@/data/fleet";

export const Route = createFileRoute("/maintenance")({
  head: () => seo("Maintenance", "MOT, service, road tax and insurance reminders for every vehicle."),
  component: Maintenance,
});

function Maintenance() {
  const items = compliance();
  const soon = items.filter((i) => i.days <= 60);
  const tag = issues.find((i) => i.id === "i2");
  return (
    <>
      <PageHeader eyebrow="Compliance" title="Maintenance" sub="We'll remind you 30 days before anything is due." />
      <div className="grid gap-4 md:grid-cols-3">
        {soon.slice(0, 3).map((i) => (
          <Card key={i.v.id + i.kind} className={i.days <= 30 ? "border-danger/30" : ""}>
            <Pill tone={i.days <= 30 ? "danger" : "warning"}>Due in {i.days} days</Pill>
            <p className="mt-4 text-lg font-semibold">{i.kind}</p>
            <p className="text-sm text-muted-foreground">{i.v.reg} · {i.v.make} {i.v.model}</p>
            <Btn variant="outline" className="mt-4" onClick={() => toast.success(`${i.kind} booking request sent for ${i.v.reg}`)}>Book now</Btn>
          </Card>
        ))}
      </div>
      {tag && (
        <Card className="mt-6 flex flex-wrap items-center justify-between gap-4 bg-secondary">
          <div><p className="text-sm font-medium">{tag.kind} · {vehicleById(tag.v).reg}</p><p className="text-xs text-muted-foreground">{tag.explain}</p></div>
          <Btn onClick={() => toast.success("Replacement battery ordered — arrives Monday")}>{tag.btn}</Btn>
        </Card>
      )}
      <Card className="mt-6">
        <CardTitle>All reminders</CardTitle>
        <Table
          mobile={items.map((i) => (
            <Link key={i.v.id + i.kind} to="/vehicles/$id" params={{ id: i.v.id }} className="block">
              <MobileRow title={`${i.v.reg} · ${i.kind}`} sub={dateLong(i.date)} right={<Pill tone={i.days <= 30 ? "danger" : i.days <= 60 ? "warning" : "success"}>{i.days <= 60 ? `${i.days} days` : "OK"}</Pill>} />
            </Link>
          ))}
          head={["Vehicle", "Item", "Due", "Status"]}>
          {items.map((i) => (
            <tr key={i.v.id + i.kind}>
              <td><Link to="/vehicles/$id" params={{ id: i.v.id }} className="font-medium hover:text-primary">{i.v.reg}</Link></td>
              <td>{i.kind}</td>
              <td className="tnum">{dateLong(i.date)}</td>
              <td><Pill tone={i.days <= 30 ? "danger" : i.days <= 60 ? "warning" : "success"}>{i.days <= 60 ? `${i.days} days` : "OK"}</Pill></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { seo } from "@/lib/seo";
import { Card, PageHeader, Pill, Table, Btn } from "@/components/ff";
import { vehicles, driverById, STATUS, SRC, vehicleMonth, gbp, mi } from "@/data/fleet";

export const Route = createFileRoute("/vehicles/")({
  head: () => seo("Vehicles", "Every van and car in your fleet with status, mileage, running cost and connection."),
  component: Vehicles,
});

function Vehicles() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader eyebrow="Fleet" title="Vehicles" sub="6 of 8 vehicle slots in use on your plan." right={<Btn onClick={() => navigate({ to: "/connections" })}>Add vehicle</Btn>} />
      <Card>
        <Table head={["Vehicle", "Driver", "Status", "30-day miles", "Monthly cost", "Cost / mile", "Connection"]}>
          {vehicles.map((v) => {
            const m = vehicleMonth(v);
            const st = STATUS[v.status];
            return (
              <tr key={v.id} className="cursor-pointer" onClick={() => navigate({ to: "/vehicles/$id", params: { id: v.id } })}>
                <td><p className="font-medium">{v.reg}</p><p className="text-xs text-muted-foreground">{v.make} {v.model}</p></td>
                <td>{driverById(v.driver)?.name}</td>
                <td><Pill tone={st.tone} dot>{st.label}</Pill></td>
                <td className="tnum">{mi(Math.round(m.miles))}</td>
                <td className="tnum">{gbp(m.total)}</td>
                <td className="tnum">{gbp(m.perMile, 2)}</td>
                <td className="text-muted-foreground">{SRC[v.conn.method]}</td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}

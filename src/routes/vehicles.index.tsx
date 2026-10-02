import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { seo } from "@/lib/seo";
import { Card, PageHeader, Pill, Table, Btn, Score } from "@/components/ff";
import { vehicles, driverById, STATUS, SRC, vehicleMonth, mi, vehicleScore } from "@/data/fleet";

export const Route = createFileRoute("/vehicles/")({
  head: () => seo("Vehicles", "Every van and car in your fleet with status, mileage and connection."),
  component: Vehicles,
});

function Vehicles() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader eyebrow="Fleet" title="Vehicles" sub="6 of 8 vehicle slots in use on your plan." right={<Btn onClick={() => navigate({ to: "/connections" })}>Add vehicle</Btn>} />
      <Card>
        <Table head={["Vehicle", "Score", "Driver", "Status", "30-day miles", "Journeys", "Connection", ""]}>
          {vehicles.map((v) => {
            const m = vehicleMonth(v);
            const st = STATUS[v.status];
            return (
              <tr key={v.id} className="cursor-pointer" onClick={() => navigate({ to: "/vehicles/$id", params: { id: v.id } })}>
                <td><p className="font-medium">{v.reg}</p><p className="text-xs text-muted-foreground">{v.make} {v.model}</p></td>
                <td><Score value={vehicleScore(v.id).overall} size={36} /></td>
                <td>{driverById(v.driver)?.name}</td>
                <td><Pill tone={st.tone} dot>{st.label}</Pill></td>
                <td className="tnum">{mi(Math.round(m.miles))}</td>
                <td className="tnum">{m.journeys}</td>
                <td className="text-muted-foreground">{SRC[v.conn.method]}</td>
                <td className="text-right">
                  <Link to="/journeys" search={{ vehicle: v.id }} onClick={(e) => e.stopPropagation()} className="whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10">View journeys</Link>
                </td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}

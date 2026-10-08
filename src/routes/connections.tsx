import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Cpu, Smartphone, Car, Plug, Tag } from "lucide-react";
import { toast } from "sonner";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader, Pill, Btn, Table } from "@/components/ff";
import { issues, vehicles, vehicleById, driverById, SRC, resolvedHistory } from "@/data/fleet";

export const Route = createFileRoute("/connections")({
  head: () => seo("Connections", "Connection health for every vehicle and simple setup for devices, smartphone app or connected vehicle data."),
  component: Connections,
});

const METHODS = [
  { id: "obd", icon: Plug, t: "OBD Device", d: "Plugs into the diagnostic port. 2 minutes, no tools.", steps: ["Device selected", "Device ordered", "Device received", "Plugged in", "Connection detected", "Connected", "Active"] },
  { id: "fitted", icon: Cpu, t: "Fitted Device", d: "Professionally installed, tamper resistant.", steps: ["Device selected", "Installer booked", "Installation complete", "Connection detected", "Connected", "Active"] },
  { id: "tag", icon: Tag, t: "Windscreen TAG", d: "Self installed on the inside of the windscreen.", steps: ["Device selected", "Device ordered", "Device received", "TAG attached", "Connection detected", "Active"] },
  { id: "app", icon: Smartphone, t: "Smartphone App + BLE Tag", d: "Driver's phone records journeys; the tag identifies the vehicle.", steps: ["Driver invited", "App installed", "Signed in", "Permissions granted", "BLE tag paired", "Tag assigned to vehicle", "Test journey complete"] },
  { id: "cvd", icon: Car, t: "Connected Vehicle Data", d: "No hardware. Uses data from compatible manufacturers.", steps: ["Check compatibility", "Owner consent", "Authorised", "First data received", "Active"] },
];

function Connections() {
  const [method, setMethod] = useState("obd");
  const [step, setStep] = useState(2);
  const [done, setDone] = useState<string[]>([]);
  const m = METHODS.find((x) => x.id === method)!;
  return (
    <>
      <PageHeader eyebrow="Data health" title="Connections" sub="How each vehicle sends us data, and anything stopping it." />

      <div className="grid gap-4 lg:grid-cols-2">
        {issues.map((i) => {
          const ok = done.includes(i.id);
          return (
            <Card key={i.id} className={ok ? "opacity-60" : ""}>
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-medium">{i.kind}</p><p className="text-xs text-muted-foreground">{vehicleById(i.v).reg}{i.d ? ` · ${driverById(i.d)?.name}` : ""}</p></div>
                <Pill tone={ok ? "success" : i.sev === "red" ? "danger" : "warning"} dot>{ok ? "Sorted" : i.health}</Pill>
              </div>
              <p className="mt-3 text-sm">{i.explain}</p>
              <p className="mt-2 text-xs text-muted-foreground">{i.impact}</p>
              <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
                <p className="text-xs text-muted-foreground">{i.action}</p>
                <Btn className="shrink-0" variant={ok ? "outline" : "primary"} onClick={() => { setDone([...done, i.id]); toast.success(`${i.btn} — done`); }}>{ok ? <><Check className="size-4" /> Done</> : i.btn}</Btn>
              </div>
            </Card>
          );
        })}
      </div>

      <AddVehicleWizard open={open} onOpenChange={setOpen} />

      <Card className="mt-6">
        <CardTitle>All vehicles</CardTitle>
        <Table head={["Vehicle", "Method", "Device / ID", "Last data", "Power"]}>
          {vehicles.map((v) => (
            <tr key={v.id}>
              <td className="font-medium">{v.reg}</td>
              <td>{SRC[v.conn.method]}</td>
              <td className="text-muted-foreground">{v.conn.id}</td>
              <td>{v.conn.last}</td>
              <td className="text-muted-foreground">{v.conn.battery ?? "—"}</td>
            </tr>
          ))}
        </Table>
        <p className="mt-6 text-xs font-medium text-muted-foreground">Recently resolved</p>
        <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
          {resolvedHistory.map((r) => <li key={r.kind + r.date}>{r.date} · {vehicleById(r.v).reg} · {r.kind} — {r.note}</li>)}
        </ul>
      </Card>
    </>
  );
}

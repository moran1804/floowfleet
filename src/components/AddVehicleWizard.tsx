import { useMemo, useState } from "react";
import { Check, Cpu, Smartphone, Car, Plug, Tag, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Btn } from "@/components/ff";
import { drivers } from "@/data/fleet";

type MethodId = "obd" | "fitted" | "tag" | "app" | "cvd";
export const METHODS: { id: MethodId; icon: any; t: string; d: string; steps: string[] }[] = [
  { id: "obd", icon: Plug, t: "OBD Device", d: "Plugs into the diagnostic port. 2 minutes, no tools.", steps: ["Device ordered", "Device received", "Plugged in", "Connection detected", "Active"] },
  { id: "fitted", icon: Cpu, t: "Fitted Device", d: "Professionally installed, tamper resistant.", steps: ["Installer booked", "Installation complete", "Connection detected", "Active"] },
  { id: "tag", icon: Tag, t: "Windscreen TAG", d: "Self installed on the inside of the windscreen.", steps: ["Device ordered", "Device received", "TAG attached", "Connection detected", "Active"] },
  { id: "app", icon: Smartphone, t: "Smartphone App + BLE Tag", d: "Driver's phone records journeys; the tag identifies the vehicle.", steps: ["Driver invited", "App installed", "Permissions granted", "BLE tag paired", "Test journey complete"] },
  { id: "cvd", icon: Car, t: "Connected Vehicle Data", d: "No hardware. Uses data from compatible manufacturers.", steps: ["Compatibility checked", "Owner consent", "Authorised", "First data received", "Active"] },
];

const CVD_MAKES = ["Ford", "Tesla", "Volkswagen", "BMW", "Mercedes-Benz", "Renault", "Kia", "Hyundai"];
const STEPS = ["Vehicle", "Your needs", "Connection", "Set up", "Review"];

const opt = (active: boolean) =>
  `rounded-xl border p-3 text-left text-sm transition-all ${active ? "border-primary bg-secondary" : "hover:bg-secondary/50"}`;
const input = "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary";

function Choice<T extends string>({ label, value, set, options }: { label: string; value: T | ""; set: (v: T) => void; options: [T, string][] }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map(([k, l]) => <button key={k} type="button" onClick={() => set(k)} className={opt(value === k)}>{l}</button>)}
      </div>
    </div>
  );
}

export function AddVehicleWizard({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [step, setStep] = useState(0);
  const [v, setV] = useState({ reg: "", type: "" as "" | "van" | "car" | "ev", make: "", model: "", driver: "" });
  const [n, setN] = useState({ drivers: "" as "" | "one" | "shared", hardware: "" as "" | "yes" | "no", owned: "" as "" | "owned" | "lease" | "personal" });
  const [method, setMethod] = useState<MethodId | "">("");
  const [s, setS] = useState({ address: "Head office, Leeds LS1 4AP", date: "", email: "", consent: false, port: "" as "" | "easy" | "hidden" });

  const cvdOk = CVD_MAKES.some((m) => v.make.trim().toLowerCase() === m.toLowerCase());
  const recommended: MethodId = useMemo(() => {
    if (n.owned === "personal") return "app";
    if (cvdOk && n.hardware !== "yes") return "cvd";
    if (n.hardware === "no") return "app";
    if (n.drivers === "shared" || n.owned === "owned") return "fitted";
    return v.type === "ev" ? "tag" : "obd";
  }, [n, cvdOk, v.type]);

  const reset = () => { setStep(0); setV({ reg: "", type: "", make: "", model: "", driver: "" }); setN({ drivers: "", hardware: "", owned: "" }); setMethod(""); setS({ address: "Head office, Leeds LS1 4AP", date: "", email: "", consent: false, port: "" }); };
  const m = METHODS.find((x) => x.id === method);

  const valid = [
    v.reg.trim().length >= 4 && !!v.type && !!v.make.trim(),
    !!n.drivers && !!n.hardware && !!n.owned,
    !!method && !(method === "cvd" && !cvdOk),
    method === "obd" ? !!s.port && !!s.address : method === "tag" ? !!s.address : method === "fitted" ? !!s.date : method === "app" ? /@/.test(s.email) : method === "cvd" ? s.consent : false,
    true,
  ][step];

  const next = () => {
    if (step === 1 && !method) setMethod(recommended);
    if (step < STEPS.length - 1) return setStep(step + 1);
    toast.success(`${v.reg.toUpperCase()} added — ${m?.t} set-up started`);
    onOpenChange(false); reset();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) reset(); }}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Add a vehicle</DialogTitle>
          <DialogDescription>Step {step + 1} of {STEPS.length} · {STEPS[step]}</DialogDescription>
        </DialogHeader>

        <div className="flex gap-1.5">
          {STEPS.map((x, i) => <span key={x} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-muted"}`} />)}
        </div>

        <div className="space-y-5 py-2">
          {step === 0 && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-medium">Registration<input className={`${input} mt-1.5 uppercase`} placeholder="e.g. YK24 ABC" value={v.reg} onChange={(e) => setV({ ...v, reg: e.target.value })} /></label>
                <label className="text-sm font-medium">Main driver
                  <select className={`${input} mt-1.5`} value={v.driver} onChange={(e) => setV({ ...v, driver: e.target.value })}>
                    <option value="">Not assigned yet</option>
                    {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium">Make<input className={`${input} mt-1.5`} placeholder="e.g. Ford" list="ff-makes" value={v.make} onChange={(e) => setV({ ...v, make: e.target.value })} /></label>
                <datalist id="ff-makes">{[...CVD_MAKES, "Vauxhall", "Peugeot", "Citroën", "Toyota", "Nissan"].map((x) => <option key={x} value={x} />)}</datalist>
                <label className="text-sm font-medium">Model<input className={`${input} mt-1.5`} placeholder="e.g. Transit Custom" value={v.model} onChange={(e) => setV({ ...v, model: e.target.value })} /></label>
              </div>
              <Choice label="Vehicle type" value={v.type} set={(t) => setV({ ...v, type: t })} options={[["van", "Van"], ["car", "Car"], ["ev", "Electric vehicle"]]} />
            </>
          )}

          {step === 1 && (
            <>
              <Choice label="Who drives it?" value={n.drivers} set={(x) => setN({ ...n, drivers: x })} options={[["one", "One regular driver"], ["shared", "Shared between drivers"]]} />
              <Choice label="Who owns the vehicle?" value={n.owned} set={(x) => setN({ ...n, owned: x })} options={[["owned", "Company owned"], ["lease", "Leased / hired"], ["personal", "Driver's own (grey fleet)"]]} />
              <Choice label="Happy to put a device in the vehicle?" value={n.hardware} set={(x) => setN({ ...n, hardware: x })} options={[["yes", "Yes"], ["no", "No hardware please"]]} />
            </>
          )}

          {step === 2 && (
            <div className="grid gap-2">
              {METHODS.map((x) => {
                const blocked = x.id === "cvd" && !cvdOk;
                return (
                  <button key={x.id} type="button" disabled={blocked} onClick={() => setMethod(x.id)} className={`${opt(method === x.id)} flex items-start gap-3 ${blocked ? "cursor-not-allowed opacity-50" : ""}`}>
                    <x.icon className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.75} />
                    <span className="flex-1">
                      <span className="flex flex-wrap items-center gap-2 font-medium">{x.t}
                        {x.id === recommended && <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] text-primary"><Sparkles className="size-3" /> Recommended</span>}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{blocked ? `Not available for ${v.make || "this make"} yet.` : x.d}</span>
                    </span>
                    {method === x.id && <Check className="size-4 text-primary" />}
                  </button>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <>
              {method === "obd" && (
                <>
                  <Choice label="Can you reach the diagnostic port easily?" value={s.port} set={(x) => setS({ ...s, port: x })} options={[["easy", "Yes, under the dash"], ["hidden", "Not sure / hidden"]]} />
                  {s.port === "hidden" && <p className="rounded-lg bg-secondary p-3 text-xs">We'll include a short extension cable and a guide for your {v.make || "vehicle"}.</p>}
                  <label className="block text-sm font-medium">Deliver device to<input className={`${input} mt-1.5`} value={s.address} onChange={(e) => setS({ ...s, address: e.target.value })} /></label>
                </>
              )}
              {method === "tag" && <label className="block text-sm font-medium">Deliver TAG to<input className={`${input} mt-1.5`} value={s.address} onChange={(e) => setS({ ...s, address: e.target.value })} /></label>}
              {method === "fitted" && (
                <label className="block text-sm font-medium">Preferred installation date
                  <input type="date" className={`${input} mt-1.5`} value={s.date} onChange={(e) => setS({ ...s, date: e.target.value })} />
                  <span className="mt-1.5 block text-xs font-normal text-muted-foreground">An installer will come to your site. It takes about 45 minutes.</span>
                </label>
              )}
              {method === "app" && (
                <label className="block text-sm font-medium">Driver's email for the app invite
                  <input type="email" className={`${input} mt-1.5`} placeholder="driver@company.co.uk" value={s.email} onChange={(e) => setS({ ...s, email: e.target.value })} />
                  <span className="mt-1.5 block text-xs font-normal text-muted-foreground">A BLE tag is posted to the driver to stick in the vehicle.</span>
                </label>
              )}
              {method === "cvd" && (
                <>
                  <p className="rounded-lg bg-secondary p-3 text-sm"><Check className="mr-1 inline size-4 text-success" /> {v.make} is compatible. The owner will get a link from {v.make} to approve data sharing.</p>
                  <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={s.consent} onChange={(e) => setS({ ...s, consent: e.target.checked })} /> I'm authorised to share this vehicle's data with FloowFleet.</label>
                </>
              )}
            </>
          )}

          {step === 4 && m && (
            <>
              <dl className="grid grid-cols-2 gap-3 rounded-xl bg-secondary p-4 text-sm">
                <div><dt className="text-xs text-muted-foreground">Vehicle</dt><dd className="font-medium">{v.reg.toUpperCase()} · {v.make} {v.model}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Driver</dt><dd className="font-medium">{drivers.find((d) => d.id === v.driver)?.name ?? "Not assigned"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Connection</dt><dd className="font-medium">{m.t}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Details</dt><dd className="font-medium">{method === "fitted" ? s.date : method === "app" ? s.email : method === "cvd" ? "Owner consent pending" : s.address}</dd></div>
              </dl>
              <div>
                <p className="mb-3 text-sm font-medium">What happens next</p>
                <ol className="space-y-2">
                  {m.steps.map((x, i) => (
                    <li key={x} className="flex items-center gap-3 text-sm">
                      <span className={`grid size-6 place-items-center rounded-full text-xs font-semibold ${i === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}</span>{x}
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-between gap-2 border-t pt-4">
          <Btn variant="outline" onClick={() => (step === 0 ? onOpenChange(false) : setStep(step - 1))}>{step === 0 ? "Cancel" : "Back"}</Btn>
          <Btn className={valid ? "" : "pointer-events-none opacity-50"} onClick={next}>{step === STEPS.length - 1 ? "Add vehicle" : "Continue"}</Btn>
        </div>
      </DialogContent>
    </Dialog>
  );
}

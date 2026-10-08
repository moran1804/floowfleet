import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Trash2 } from "lucide-react";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader } from "@/components/ff";
import { FleetMap, TONE_HEX } from "@/components/FleetMap";
import { vehicles, driverById, STATUS, toLatLng, type LatLng } from "@/data/fleet";
import { usePlaces, addPlace, removePlace, placeAt } from "@/lib/places";

export const Route = createFileRoute("/places")({
  head: () => seo("Favourite places", "Save favourite places like your office or depot and see which vehicles are there."),
  component: Places,
});

const RADII = [100, 250, 500, 1000];

function Places() {
  const places = usePlaces();
  const [pin, setPin] = useState<LatLng | null>(null);
  const [name, setName] = useState("");
  const [radius, setRadius] = useState(250);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const save = async () => {
    if (!pin || !name.trim()) return;
    setBusy(true); setErr("");
    try {
      await addPlace({ name: name.trim().slice(0, 40), lat: pin.lat, lng: pin.lng, radius_m: radius });
      setPin(null); setName("");
    } catch { setErr("Couldn't save that place. Please try again."); }
    setBusy(false);
  };

  const circles = [
    ...places.map((p) => ({ id: p.id, center: { lat: p.lat, lng: p.lng }, radius: p.radius_m })),
    ...(pin ? [{ id: "new", center: pin, radius, color: "#E08A00" }] : []),
  ];

  return (
    <>
      <PageHeader eyebrow="Fleet" title="Favourite places" sub="Tap the map to drop a place. Vehicles inside it are tagged across the app." />
      <div className="grid gap-6 lg:grid-cols-5 [&>*]:min-w-0">
        <Card className="overflow-hidden p-2 lg:col-span-3">
          <FleetMap
            className="h-[320px] md:h-[460px]"
            circles={circles}
            onMapClick={setPin}
            markers={vehicles.map((v) => ({ id: v.id, position: toLatLng(v.x, v.y), label: driverById(v.driver)?.ini, color: TONE_HEX[STATUS[v.status].tone], size: "sm", title: v.reg }))}
          />
        </Card>
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardTitle>Add a place</CardTitle>
            {!pin ? (
              <p className="text-sm text-muted-foreground">Tap anywhere on the map to choose the spot.</p>
            ) : (
              <div className="flex flex-col gap-3">
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Name, e.g. Office" className="h-10 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
                <div>
                  <p className="mb-1.5 text-xs text-muted-foreground">Size of area</p>
                  <div className="flex flex-wrap gap-1.5">
                    {RADII.map((r) => (
                      <button key={r} onClick={() => setRadius(r)} className={`rounded-full border px-3 py-1 text-xs font-medium ${radius === r ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground"}`}>{r < 1000 ? `${r} m` : "1 km"}</button>
                    ))}
                  </div>
                </div>
                {err && <p className="text-xs text-danger">{err}</p>}
                <div className="flex gap-2">
                  <button disabled={busy || !name.trim()} onClick={save} className="h-9 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">Save place</button>
                  <button onClick={() => setPin(null)} className="h-9 rounded-full border px-4 text-sm">Cancel</button>
                </div>
              </div>
            )}
          </Card>
          <Card>
            <CardTitle right={<span className="text-xs text-muted-foreground">{places.length} saved</span>}>Your places</CardTitle>
            {places.length === 0 && <p className="text-sm text-muted-foreground">No places yet.</p>}
            <ul className="-mx-2 flex flex-col">
              {places.map((p) => {
                const here = vehicles.filter((v) => placeAt(toLatLng(v.x, v.y), [p]));
                return (
                  <li key={p.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5">
                    <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-primary"><MapPin className="size-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{p.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.radius_m} m area · {here.length ? here.map((v) => v.reg).join(", ") : "No vehicles here"}</span>
                    </span>
                    <button aria-label={`Remove ${p.name}`} onClick={() => removePlace(p.id)} className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-danger"><Trash2 className="size-4" /></button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

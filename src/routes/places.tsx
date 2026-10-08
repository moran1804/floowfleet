import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Pencil, Trash2 } from "lucide-react";
import { seo } from "@/lib/seo";
import { Card, CardTitle, PageHeader } from "@/components/ff";
import { FleetMap, TONE_HEX } from "@/components/FleetMap";
import { vehicles, driverById, STATUS, toLatLng, type LatLng } from "@/data/fleet";
import { PlaceSearch } from "@/components/PlaceSearch";
import { usePlaces, addPlace, updatePlace, removePlace, placeAt } from "@/lib/places";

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
  const [editId, setEditId] = useState<string | null>(null);
  const [found, setFound] = useState<LatLng | null>(null);
  const [draw, setDraw] = useState(true);
  const [focus, setFocus] = useState<{ center: LatLng; zoom?: number } | null>(null);

  const save = async () => {
    if (!pin || !name.trim()) return;
    setBusy(true); setErr("");
    try {
      const row = { name: name.trim().slice(0, 40), lat: pin.lat, lng: pin.lng, radius_m: radius };
      if (editId) await updatePlace(editId, row); else await addPlace(row);
      cancel();
    } catch { setErr("Couldn't save that place. Please try again."); }
    setBusy(false);
  };

  const cancel = () => { setPin(null); setName(""); setEditId(null); };
  const zoomFor = (r: number) => (r <= 150 ? 17 : r <= 400 ? 16 : r <= 900 ? 15 : r <= 2000 ? 14 : 13);
  const select = (p: { lat: number; lng: number; radius_m: number }) => setFocus({ center: { lat: p.lat, lng: p.lng }, zoom: zoomFor(p.radius_m) });
  const edit = (p: { id: string; name: string; lat: number; lng: number; radius_m: number }) => {
    setEditId(p.id); setName(p.name); setPin({ lat: p.lat, lng: p.lng }); setRadius(p.radius_m); select(p);
  };

  const circles = [
    ...places.filter((p) => p.id !== editId).map((p) => ({ id: p.id, center: { lat: p.lat, lng: p.lng }, radius: p.radius_m })),
  ];

  return (
    <>
      <PageHeader eyebrow="Fleet" title="Favourite places" sub="Search for an address, then click and drag on the map to draw the area. Vehicles inside it are tagged across the app." />
      <div className="grid gap-6 lg:grid-cols-5 [&>*]:min-w-0">
        <Card className="overflow-hidden p-2 lg:col-span-3">
          <div className="flex flex-wrap items-center gap-2 p-2">
            <div className="min-w-[220px] flex-1"><PlaceSearch onPick={(p, n) => { setFocus({ center: p, zoom: 16 }); setFound(p); setPin(p); if (!name) setName(n.slice(0, 40)); }} /></div>
            <div className="flex rounded-full border p-0.5 text-xs font-medium">
              <button onClick={() => setDraw(true)} className={`rounded-full px-3 py-1.5 ${draw ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>Draw area</button>
              <button onClick={() => setDraw(false)} className={`rounded-full px-3 py-1.5 ${!draw ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>Move map</button>
            </div>
          </div>
          <FleetMap
            fit={false}
            zoom={12}
            focus={focus}
            onDraw={draw ? (c, r) => { setPin(c); setRadius(r); } : undefined}
            className="h-[320px] md:h-[460px]"
            circles={circles}
            draft={pin ? { center: pin, radius } : null}
            onDraftChange={(c, r) => { setPin(c); setRadius(Math.max(50, Math.min(5000, r))); }}
            onMapClick={setPin}
            markers={[...(found ? [{ id: "search", position: found, color: "#E08A00", size: "sm" as const, title: "Search result" }] : []), ...vehicles.map((v) => ({ id: v.id, position: toLatLng(v.x, v.y), label: driverById(v.driver)?.ini, color: TONE_HEX[STATUS[v.status].tone], size: "sm" as const, title: v.reg }))]}
          />
        </Card>
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardTitle>{editId ? "Edit place" : "Add a place"}</CardTitle>
            {!pin ? (
              <p className="text-sm text-muted-foreground">Click and drag on the map to draw a circle, or click once to drop a 250 m area. Drag the circle to move it, or its edge dots to resize.</p>
            ) : (
              <div className="flex flex-col gap-3">
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Name, e.g. Office" className="h-10 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
                <div>
                  <p className="mb-1.5 text-xs text-muted-foreground">Size of area</p>
                  <div className="mb-2 flex items-center gap-3"><input type="range" min={50} max={3000} step={10} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="flex-1 accent-primary" /><span className="w-16 text-right text-xs font-medium">{radius < 1000 ? `${radius} m` : `${(radius / 1000).toFixed(1)} km`}</span></div>
                  <div className="flex flex-wrap gap-1.5">
                    {RADII.map((r) => (
                      <button key={r} onClick={() => setRadius(r)} className={`rounded-full border px-3 py-1 text-xs font-medium ${radius === r ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground"}`}>{r < 1000 ? `${r} m` : "1 km"}</button>
                    ))}
                  </div>
                </div>
                {err && <p className="text-xs text-danger">{err}</p>}
                <div className="flex gap-2">
                  <button disabled={busy || !name.trim()} onClick={save} className="h-9 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">{editId ? "Save changes" : "Save place"}</button>
                  <button onClick={cancel} className="h-9 rounded-full border px-4 text-sm">Cancel</button>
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
                  <li key={p.id} onClick={() => select(p)} className={`flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-secondary/60 ${editId === p.id ? "bg-primary/5" : ""}`}>
                    <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-primary"><MapPin className="size-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{p.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.radius_m} m area · {here.length ? here.map((v) => v.reg).join(", ") : "No vehicles here"}</span>
                    </span>
                    <button aria-label={`Edit ${p.name}`} onClick={(e) => { e.stopPropagation(); edit(p); }} className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-primary"><Pencil className="size-4" /></button>
                    <button aria-label={`Remove ${p.name}`} onClick={(e) => { e.stopPropagation(); if (editId === p.id) cancel(); void removePlace(p.id); }} className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-danger"><Trash2 className="size-4" /></button>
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

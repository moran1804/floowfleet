import { useEffect, useSyncExternalStore } from "react";
import { MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { LatLng } from "@/data/fleet";
import { toLatLng } from "@/data/fleet";

export type Place = { id: string; name: string; lat: number; lng: number; radius_m: number };

let places: Place[] = [];
let loaded = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const EMPTY: Place[] = [];

async function refresh() {
  const { data } = await supabase.from("places").select("id,name,lat,lng,radius_m").order("name");
  places = data ?? [];
  loaded = true;
  emit();
}

export function usePlaces() {
  const list = useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f); },
    () => places,
    () => EMPTY,
  );
  useEffect(() => { if (!loaded) void refresh(); }, []);
  return list;
}

export async function addPlace(p: Omit<Place, "id">) {
  const { error } = await supabase.from("places").insert(p);
  if (error) throw error;
  await refresh();
}

export async function updatePlace(id: string, p: Omit<Place, "id">) {
  const { error } = await supabase.from("places").update(p).eq("id", id);
  if (error) throw error;
  await refresh();
}

export async function removePlace(id: string) {
  const { error } = await supabase.from("places").delete().eq("id", id);
  if (error) throw error;
  await refresh();
}

/** Distance in metres between two points. */
export function distanceM(a: LatLng, b: LatLng) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** The closest favourite place whose geofence contains the point, if any. */
export function placeAt(pos: LatLng, list: Place[]): Place | undefined {
  let best: Place | undefined, bestD = Infinity;
  for (const p of list) {
    const d = distanceM(pos, p);
    if (d <= p.radius_m && d < bestD) { best = p; bestD = d; }
  }
  return best;
}

export function PlaceTag({ x, y }: { x: number; y: number }) {
  const list = usePlaces();
  const p = placeAt(toLatLng(x, y), list);
  if (!p) return null;
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
      <MapPin className="size-3" strokeWidth={2} />At {p.name}
    </span>
  );
}

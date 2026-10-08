import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { searchPlaces, placeLocation } from "@/lib/geo-search.functions";
import type { LatLng } from "@/data/fleet";

export function PlaceSearch({ onPick }: { onPick: (p: LatLng, name: string) => void }) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  const token = useRef(crypto.randomUUID());
  const seq = useRef(0);

  useEffect(() => {
    if (q.trim().length < 2) { setItems([]); return; }
    const n = ++seq.current;
    const t = setTimeout(async () => {
      try {
        const r = await searchPlaces({ data: { input: q, sessionToken: token.current } });
        if (n === seq.current) { setItems(r); setErr(""); setOpen(true); }
      } catch { if (n === seq.current) setErr("Search unavailable right now."); }
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const pick = async (it: { id: string; text: string }) => {
    setOpen(false); setQ(it.text);
    try {
      const r = await placeLocation({ data: { placeId: it.id, sessionToken: token.current } });
      onPick({ lat: r.lat, lng: r.lng }, r.name || it.text.split(",")[0]!);
    } catch { setErr("Couldn't find that location."); }
    token.current = crypto.randomUUID();
  };

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => items.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Search an address or place"
        className="h-10 w-full rounded-full border bg-background pl-9 pr-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-ring"
      />
      {err && <p className="mt-1 text-xs text-danger">{err}</p>}
      {open && items.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border bg-popover shadow-lg">
          {items.map((it) => (
            <li key={it.id}>
              <button onMouseDown={(e) => e.preventDefault()} onClick={() => pick(it)} className="block w-full truncate px-3 py-2 text-left text-sm hover:bg-secondary">{it.text}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

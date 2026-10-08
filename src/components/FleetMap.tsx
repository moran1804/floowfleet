import { useEffect, useRef, useState } from "react";
import type { LatLng } from "@/data/fleet";

declare global {
  interface Window {
    google?: any;
    __ffMapsInit?: () => void;
  }
}

let loader: Promise<void> | null = null;
function loadMaps(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject();
  if (window.google?.maps?.Map) return Promise.resolve();
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    window.__ffMapsInit = () => resolve();
    const env = import.meta.env as Record<string, string | undefined>;
    const key = env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"];
    const channel = env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"] ?? "";
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&callback=__ffMapsInit&channel=${channel}`;
    s.async = true;
    s.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(s);
  });
  return loader;
}

const MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#f3f6fb" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#5b6576" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#ffffff" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#dbe6f6" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#c6d6ee" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#cfe0f3" }] },
  { featureType: "landscape.natural", elementType: "geometry", stylers: [{ color: "#eaf1e8" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#bcd3e1" }] },
];

export type MapMarker = {
  id: string;
  position: LatLng;
  label?: string | undefined;
  color?: string | undefined;
  size?: "sm" | "md" | "lg" | undefined;
  selected?: boolean | undefined;
  title?: string | undefined;
  onClick?: (() => void) | undefined;
};
export type MapCircle = { id: string; center: LatLng; radius: number; color?: string | undefined };
export type MapLine = { id: string; path: LatLng[]; color?: string | undefined; weight?: number | undefined };

function pinSvg(color: string, label: string, size: number, selected = false) {
  const r = size / 2;
  const halo = selected ? `<circle cx="${r}" cy="${r}" r="${r}" fill="${color}" fill-opacity="0.25"/>` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${halo}<circle cx="${r}" cy="${r}" r="${selected ? r * 0.62 : r - 2}" fill="${color}" stroke="white" stroke-width="3"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Inter,Arial" font-weight="600" font-size="${size * (selected ? 0.24 : 0.36)}" fill="white">${label}</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function distM(a: LatLng, b: LatLng) {
  const R = 6371000, toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function FleetMap({
  markers = [],
  lines = [],
  className = "h-80",
  center,
  zoom = 11,
  fit = true,
  circles = [],
  onMapClick,
  onDraw,
  focus,
  draft,
  onDraftChange,
}: {
  circles?: MapCircle[];
  onMapClick?: ((p: LatLng) => void) | undefined;
  onDraw?: ((center: LatLng, radius: number) => void) | undefined;
  focus?: { center: LatLng; zoom?: number } | null | undefined;
  draft?: { center: LatLng; radius: number } | null | undefined;
  onDraftChange?: ((center: LatLng, radius: number) => void) | undefined;
  markers?: MapMarker[];
  lines?: MapLine[];
  className?: string;
  center?: LatLng | undefined;
  zoom?: number;
  fit?: boolean;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const overlays = useRef<any[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const clickRef = useRef(onMapClick);
  clickRef.current = onMapClick;
  const drawRef = useRef(onDraw);
  drawRef.current = onDraw;

  useEffect(() => {
    let alive = true;
    loadMaps()
      .then(() => {
        if (!alive || !el.current) return;
        const g = window.google.maps;
        map.current = new g.Map(el.current, {
          center: center ?? { lat: 53.7997, lng: -1.5492 },
          zoom,
          styles: MAP_STYLE,
          clickableIcons: false,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "cooperative",
        });
        const m = map.current;
        let start: any = null;
        let live: any = null;
        let dragged = false;
        const ll = (e: any) => ({ lat: e.latLng.lat(), lng: e.latLng.lng() });
        m.addListener("mousedown", (e: any) => {
          if (!drawRef.current) return;
          start = e.latLng; dragged = false;
          live = new g.Circle({ map: m, center: start, radius: 1, strokeColor: "#E08A00", strokeWeight: 2, fillColor: "#E08A00", fillOpacity: 0.15, clickable: false });
        });
        m.addListener("mousemove", (e: any) => {
          if (!start || !live) return;
          const r = g.geometry ? g.geometry.spherical.computeDistanceBetween(start, e.latLng) : distM(ll({ latLng: start }), ll(e));
          if (r > 15) dragged = true;
          live.setRadius(r);
        });
        const finish = () => {
          if (!start || !live) return;
          const r = Math.round(live.getRadius());
          const c = { lat: start.lat(), lng: start.lng() };
          live.setMap(null); live = null; start = null;
          if (dragged) drawRef.current?.(c, Math.max(50, Math.min(5000, r)));
        };
        m.addListener("mouseup", finish);
        document.addEventListener("mouseup", finish);
        m.addListener("click", (e: any) => {
          if (dragged) { dragged = false; return; }
          clickRef.current?.(ll(e));
        });
        setReady(true);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready || !map.current) return;
    map.current.setOptions({ draggable: !onDraw, draggableCursor: onDraw ? "crosshair" : null });
  }, [ready, !!onDraw]);

  useEffect(() => {
    if (!ready || !map.current || !focus) return;
    map.current.panTo(focus.center);
    map.current.setZoom(focus.zoom ?? 16);
  }, [ready, focus]);

  // Editable draft circle (drag to move, handles to resize) — kept separate so it isn't rebuilt mid-drag
  const draftObj = useRef<any>(null);
  const draftCb = useRef(onDraftChange);
  draftCb.current = onDraftChange;
  useEffect(() => {
    if (!ready || !map.current) return;
    const g = window.google.maps;
    if (!draft) { draftObj.current?.setMap(null); draftObj.current = null; return; }
    if (!draftObj.current) {
      const c = new g.Circle({ map: map.current, center: draft.center, radius: draft.radius, editable: true, draggable: true, strokeColor: "#E08A00", strokeWeight: 2, fillColor: "#E08A00", fillOpacity: 0.15, zIndex: 50 });
      const emit = () => {
        const ctr = c.getCenter();
        draftCb.current?.({ lat: ctr.lat(), lng: ctr.lng() }, Math.round(c.getRadius()));
      };
      c.addListener("radius_changed", emit);
      c.addListener("dragend", emit);
      draftObj.current = c;
    } else {
      const c = draftObj.current;
      const ctr = c.getCenter();
      if (Math.abs(ctr.lat() - draft.center.lat) > 1e-7 || Math.abs(ctr.lng() - draft.center.lng) > 1e-7) c.setCenter(draft.center);
      if (Math.abs(c.getRadius() - draft.radius) > 1) c.setRadius(draft.radius);
    }
  }, [ready, draft?.center.lat, draft?.center.lng, draft?.radius, !!draft]);

  const sig = JSON.stringify([markers.map((m) => [m.id, m.position, m.label, m.color, m.size, m.selected]), lines.map((l) => [l.id, l.path.length, l.color]), circles]);

  useEffect(() => {
    if (!ready || !map.current) return;
    const g = window.google.maps;
    overlays.current.forEach((o) => o.setMap(null));
    overlays.current = [];
    const bounds = new g.LatLngBounds();
    for (const l of lines) {
      overlays.current.push(
        new g.Polyline({ map: map.current, path: l.path, strokeColor: l.color ?? "#0F4DAE", strokeOpacity: 0.9, strokeWeight: l.weight ?? 4, geodesic: true }),
      );
      l.path.forEach((p) => bounds.extend(p));
    }
    for (const c of circles) {
      const col = c.color ?? "#0F4DAE";
      overlays.current.push(
        new g.Circle({ map: map.current, center: c.center, radius: c.radius, strokeColor: col, strokeOpacity: 0.8, strokeWeight: 2, fillColor: col, fillOpacity: 0.12, clickable: false }),
      );
    }
    for (const m of markers) {
      const px = m.selected ? 64 : m.size === "sm" ? 18 : m.size === "lg" ? 40 : 32;
      const mk = new g.Marker({
        map: map.current,
        position: m.position,
        title: m.title,
        zIndex: m.selected ? 1000 : undefined,
        icon: { url: pinSvg(m.color ?? "#0B2141", m.label ?? "", px, m.selected), scaledSize: new g.Size(px, px), anchor: new g.Point(px / 2, px / 2) },
      });
      if (m.onClick) mk.addListener("click", m.onClick);
      overlays.current.push(mk);
      bounds.extend(m.position);
    }
    if (fit && (markers.length + lines.length) > 0) {
      if (markers.length === 1 && lines.length === 0) {
        map.current.setCenter(markers[0]!.position);
        map.current.setZoom(14);
      } else map.current.fitBounds(bounds, 48);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, sig]);

  return (
    <div className={`relative overflow-hidden rounded-xl bg-surface ${className}`}>
      <div ref={el} className="absolute inset-0" />
      {!ready && (
        <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
          {failed ? "Map unavailable" : "Loading map…"}
        </div>
      )}
    </div>
  );
}

export const TONE_HEX: Record<string, string> = {
  success: "#1F9D74",
  primary: "#0F4DAE",
  muted: "#0B2141",
  warning: "#E59A0B",
  danger: "#F05A50",
};

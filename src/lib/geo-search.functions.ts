import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_maps";

function creds() {
  const a = process.env["LOVABLE_API_KEY"];
  const b = process.env["GOOGLE_MAPS_API_KEY"];
  if (!a || !b) throw new Error("Google Maps is not connected");
  return { Authorization: `Bearer ${a}`, "X-Connection-Api-Key": b, "Content-Type": "application/json" };
}

async function check(res: Response) {
  if (!res.ok) {
    const body = await res.text();
    console.error(`Maps request failed [${res.status}]: ${body}`);
    throw new Error(`Search failed (${res.status})`);
  }
  return res.json();
}

export const searchPlaces = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ input: z.string().trim().min(2).max(120), sessionToken: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const res = await fetch(`${GATEWAY_URL}/places/v1/places:autocomplete`, {
      method: "POST",
      headers: { ...creds(), "X-Goog-FieldMask": "suggestions.placePrediction.placeId,suggestions.placePrediction.text.text" },
      body: JSON.stringify({
        input: data.input,
        sessionToken: data.sessionToken,
        includedRegionCodes: ["gb"],
        locationBias: { circle: { center: { latitude: 53.7997, longitude: -1.5492 }, radius: 50000 } },
      }),
    });
    const j = await check(res);
    return ((j.suggestions ?? []) as any[])
      .filter((s) => s.placePrediction)
      .slice(0, 6)
      .map((s) => ({ id: String(s.placePrediction.placeId), text: String(s.placePrediction.text?.text ?? "") }));
  });

export const placeLocation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ placeId: z.string().regex(/^[A-Za-z0-9_-]{5,300}$/), sessionToken: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const res = await fetch(`${GATEWAY_URL}/places/v1/places/${data.placeId}?sessionToken=${data.sessionToken}`, {
      headers: { ...creds(), "X-Goog-FieldMask": "location,displayName" },
    });
    const j = await check(res);
    return { lat: Number(j.location.latitude), lng: Number(j.location.longitude), name: String(j.displayName?.text ?? "") };
  });

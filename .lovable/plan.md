# FloowFleet — polished clickable prototype

Rebuild the uploaded FloowFleet design as a real, fully clickable web app, using The Floow brand (logos, symbol, colours, Inter + Marcellus fonts), realistic UK demo data (miles, mpg, £), and Google Maps for every map.

## Screens (one page each, all linked from a slim left sidebar)
1. **Overview** — "Anything to deal with today?" action list, fleet map snapshot, cost/safety/utilisation headline cards.
2. **Live map** — full-height Google Map with up to 8 vehicle markers (moving / idle / parked), side list, click a vehicle to see driver, speed, last update.
3. **Vehicles** list + **Vehicle detail** (location map, journeys, costs, maintenance, connection method: OBD / Fitted / Windscreen TAG / Smartphone + BLE / Connected vehicle).
4. **Journeys** list + **Journey detail** — Google Map with route line, start/end, harsh braking / speeding event pins, business vs personal toggle.
5. **Drivers** + **Driver detail** — safety score, trends, coaching tips.
6. **Safety** — fleet risk insights and events.
7. **Costs** — fuel and running cost breakdowns with charts.
8. **Maintenance & compliance** — MOT, service, insurance, tax reminders, TAG battery warnings.
9. **Reports** — simple downloadable-looking report cards.
10. **Connections** — add-vehicle wizards for device, smartphone app + BLE tag, and connected vehicle routes, with the step-by-step status tracker from the brief.

## "Sleeker" polish
- Lighter, airier layout: more white space, fewer borders, soft blue-tint surfaces, navy text, Floow blue for actions only.
- Marcellus for page titles, Inter everywhere else; consistent number styling.
- Small, purposeful motion (panel slides, hover lift); no clutter or decorative gradients.
- Clean custom Google Map style (muted greys and blues) with branded vehicle markers so maps feel part of the product.
- Works on laptop and tablet widths.

## Google Maps
- Connect the Google Maps connector (a connect card will appear for you to approve).
- Maps render in the preview and on your published lovable.app address; on a custom domain you'd need your own key later.

## Technical details
- TanStack routes per screen (`/`, `/map`, `/vehicles`, `/vehicles/$id`, `/journeys`, `/journeys/$id`, `/drivers/$id`, `/safety`, `/costs`, `/maintenance`, `/reports`, `/connections`), each with its own head metadata.
- Port `fleet-data.js` into a typed `src/data/fleet.ts`; demo journeys get real UK lat/lng polylines (e.g. Leeds/Manchester area).
- Shared `<FleetMap>` component: loads Maps JS async with callback + channel param via browser key, `google.maps.Marker`, Polyline, `clickableIcons: false`, client-only.
- Brand tokens from `colors_and_type.css` mapped into `src/styles.css` (oklch); fonts self-hosted as Lovable Assets; logo/symbol SVGs used inline/favicon from symbol PNG.
- Charts with Recharts. No backend needed.

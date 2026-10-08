<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Demo fleet data lives in `src/data/fleet-raw.ts` (ported design data) and is accessed only via `src/data/fleet.ts`, which converts schematic x/y to Leeds lat/lng — keeps one source of truth.
- All maps use the shared `src/components/FleetMap.tsx` (Google Maps JS via connector browser key, no Places) — consistent styling and single loader.
- Site access uses Lovable Cloud email/password auth checked client-side in the root route (session is in browser storage); sign-up limited to the company email domain via a database trigger plus client check.
- Places table is shared by all signed-in users; geofence tags computed client-side in src/lib/places.tsx.

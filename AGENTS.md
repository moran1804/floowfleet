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
- Site access uses a shared-password gate (`src/lib/gate.functions.ts`, encrypted session cookie, password in server-only secret) checked in the root route's beforeLoad — no per-user accounts needed for the prototype.

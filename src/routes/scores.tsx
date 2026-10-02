import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { seo } from "@/lib/seo";
import { Card, PageHeader, Table, Score, ScoreBoard } from "@/components/ff";
import { format, parseISO, startOfDay, endOfDay, subDays, isSameDay } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { vehicles, driverById, journeys, aggregate, NOW, SCORE_KEYS, SCORE_LABEL } from "@/data/fleet";

const PRESETS = [7, 14, 30, 90];
const iso = (d: Date) => format(d, "yyyy-MM-dd");

export const Route = createFileRoute("/scores")({
  validateSearch: (s: Record<string, unknown>): { from?: string; to?: string } => ({
    ...(typeof s["from"] === "string" ? { from: s["from"] } : {}),
    ...(typeof s["to"] === "string" ? { to: s["to"] } : {}),
  }),
  head: () => seo("Scores", "Fleet driving score with an overall rating and per-vehicle breakdown by category, over any date range."),
  component: Scores,
});

function Scores() {
  const navigate = useNavigate({ from: "/scores" });
  const search = Route.useSearch();
  const today = new Date(NOW);
  const parse = (v: string | undefined, d: Date) => { const x = v ? parseISO(v) : d; return isNaN(x.getTime()) ? d : x; };
  const from = startOfDay(parse(search.from, subDays(today, 29)));
  const to = endOfDay(parse(search.to, today));
  const list = journeys.filter((j) => j.ts >= from.getTime() && j.ts <= to.getTime());
  const setRange = (f: Date, t: Date) => navigate({ search: { from: iso(f), to: iso(t) } });
  const activePreset = isSameDay(to, today) ? PRESETS.find((n) => isSameDay(from, subDays(today, n - 1))) : undefined;
  const fleet = aggregate(list);
  const rows = vehicles
    .map((v) => ({ v, s: aggregate(list.filter((j) => j.v === v.id)) }))
    .sort((a, b) => b.s.overall - a.s.overall);

  return (
    <>
      <PageHeader eyebrow="Driving behaviour" title="Scores" sub={`${fleet.journeys} journeys · ${Math.round(fleet.miles).toLocaleString("en-GB")} miles · weighted by miles`} />

      <div className="mb-4 flex flex-wrap gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <button className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary">
              <CalendarIcon className="size-4 text-muted-foreground" />
              {format(from, "d MMM yyyy")} – {format(to, "d MMM yyyy")}
              {activePreset && <span className="text-xs text-muted-foreground">· Last {activePreset} days</span>}
            </button>
          </PopoverTrigger>
          <PopoverContent className="flex w-auto gap-0 p-0" align="start">
            <div className="flex flex-col gap-1 border-r p-3">
              <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">Presets</p>
              {PRESETS.map((n) => (
                <button
                  key={n}
                  onClick={() => setRange(subDays(today, n - 1), today)}
                  className={`rounded-md px-3 py-1.5 text-left text-sm transition-colors ${activePreset === n ? "bg-navy text-navy-foreground" : "hover:bg-secondary"}`}
                >
                  Last {n} days
                </button>
              ))}
            </div>
            <Calendar
              mode="range"
              numberOfMonths={2}
              defaultMonth={subDays(to, 31)}
              selected={{ from, to }}
              onSelect={(r) => r?.from && setRange(r.from, r.to ?? r.from)}
              disabled={{ after: today }}
              className="pointer-events-auto p-3"
            />
          </PopoverContent>
        </Popover>
      </div>

      <ScoreBoard s={fleet} />

      <Card className="mt-6">
        <Table
          mobile={rows.map(({ v, s }) => (
            <div key={v.id} className="cursor-pointer px-2 py-4" onClick={() => navigate({ to: "/vehicles/$id", params: { id: v.id } })}>
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{v.reg} <span className="font-normal text-muted-foreground">· {v.make} {v.model}</span></p>
                  <p className="truncate text-xs text-muted-foreground">{driverById(v.driver)?.name} · <Link to="/journeys" search={{ vehicle: v.id }} onClick={(e) => e.stopPropagation()} className="font-medium text-primary">{s.journeys} journeys →</Link></p>
                </div>
                {s.journeys ? <Score value={s.overall} size={48} /> : <span className="text-muted-foreground">—</span>}
              </div>
              {s.journeys > 0 && (
                <div className="mt-3 grid grid-cols-5 gap-1">
                  {SCORE_KEYS.map((k) => (
                    <div key={k} className="flex flex-col items-center gap-1">
                      <Score value={s.subs[k]} size={34} />
                      <span className="text-center text-[10px] leading-tight text-muted-foreground">{SCORE_LABEL[k]}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          head={["Vehicle", "Driver", "Overall", ...SCORE_KEYS.map((k) => SCORE_LABEL[k]), "Journeys", ""]}>
          {rows.map(({ v, s }) => (
            <tr key={v.id} className="cursor-pointer" onClick={() => navigate({ to: "/vehicles/$id", params: { id: v.id } })}>
              <td><p className="font-medium">{v.reg}</p><p className="text-xs text-muted-foreground">{v.make} {v.model}</p></td>
              <td>{driverById(v.driver)?.name}</td>
              <td>{s.journeys ? <Score value={s.overall} size={40} /> : <span className="text-muted-foreground">—</span>}</td>
              {SCORE_KEYS.map((k) => (
                <td key={k}>{s.journeys ? <Score value={s.subs[k]} size={32} /> : <span className="text-muted-foreground">—</span>}</td>
              ))}
              <td className="tnum">{s.journeys}</td>
              <td className="text-right">
                <Link to="/journeys" search={{ vehicle: v.id }} onClick={(e) => e.stopPropagation()} className="whitespace-nowrap text-xs font-medium text-primary">Journeys →</Link>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { seo } from "@/lib/seo";
import { Card, PageHeader, Table, Score, ScoreBoard } from "@/components/ff";
import { vehicles, driverById, journeysSince, aggregate, DAY, SCORE_KEYS, SCORE_LABEL } from "@/data/fleet";

const RANGES = [
  { k: "7", label: "Last 7 days", days: 7 },
  { k: "14", label: "Last 14 days", days: 14 },
  { k: "30", label: "Last 30 days", days: 30 },
  { k: "90", label: "Last 90 days", days: 90 },
] as const;

export const Route = createFileRoute("/scores")({
  validateSearch: (s: Record<string, unknown>): { range?: string } => (typeof s["range"] === "string" ? { range: s["range"] } : {}),
  head: () => seo("Scores", "Fleet driving score with an overall rating and per-vehicle breakdown by category, over any date range."),
  component: Scores,
});

function Scores() {
  const navigate = useNavigate({ from: "/scores" });
  const { range } = Route.useSearch();
  const r = RANGES.find((x) => x.k === range) ?? RANGES[2];
  const list = journeysSince(r.days * DAY);
  const fleet = aggregate(list);
  const rows = vehicles
    .map((v) => ({ v, s: aggregate(list.filter((j) => j.v === v.id)) }))
    .sort((a, b) => b.s.overall - a.s.overall);

  return (
    <>
      <PageHeader eyebrow="Driving behaviour" title="Scores" sub={`${fleet.journeys} journeys · ${Math.round(fleet.miles).toLocaleString("en-GB")} miles · weighted by miles`} />

      <div className="mb-4 flex flex-wrap gap-2">
        {RANGES.map((x) => (
          <button
            key={x.k}
            onClick={() => navigate({ search: { range: x.k } })}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${r.k === x.k ? "bg-navy text-navy-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <ScoreBoard s={fleet} />

      <Card className="mt-6">
        <Table head={["Vehicle", "Driver", "Overall", ...SCORE_KEYS.map((k) => SCORE_LABEL[k]), "Journeys", ""]}>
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

import { createFileRoute, Link } from "@tanstack/react-router";
import { seo } from "@/lib/seo";
import { Card, PageHeader, Score, Avatar, Pill } from "@/components/ff";
import { drivers, vehicleById, journeysSince, DAY, milesFor } from "@/data/fleet";

export const Route = createFileRoute("/drivers/")({
  head: () => seo("Drivers", "Driver safety scores, trends and coaching for your team."),
  component: Drivers,
});

function Drivers() {
  const sorted = [...drivers].sort((a, b) => b.score - a.score);
  return (
    <>
      <PageHeader eyebrow="Team" title="Drivers" sub="Scores out of 100, based on speed, braking, acceleration, cornering and phone use." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((d) => {
          const miles = milesFor(journeysSince(30 * DAY).filter((j) => j.d === d.id));
          return (
            <Link key={d.id} to="/drivers/$id" params={{ id: d.id }}>
              <Card className="h-full transition-all hover:-translate-y-0.5">
                <div className="flex items-center gap-3">
                  <Avatar ini={d.ini} className="size-11" />
                  <div className="flex-1"><p className="font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{d.role}</p></div>
                  <Score value={d.score} size={52} />
                </div>
                <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{d.vehicles.map((v: string) => vehicleById(v)?.reg).join(", ")} · {Math.round(miles)} mi</span>
                  <Pill tone={d.trend > 0 ? "success" : d.trend < 0 ? "danger" : "muted"}>{d.trend > 0 ? "↑" : d.trend < 0 ? "↓" : "–"} {Math.abs(d.trend)}</Pill>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}

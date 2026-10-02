import { createFileRoute } from "@tanstack/react-router";
import { FileText, Download } from "lucide-react";
import { toast } from "sonner";
import { seo } from "@/lib/seo";
import { Card, PageHeader } from "@/components/ff";

export const Route = createFileRoute("/reports")({
  head: () => seo("Reports", "Simple fleet reports: business mileage, costs, safety and HMRC-ready logs."),
  component: Reports,
});

const REPORTS = [
  { t: "Business mileage log", d: "HMRC-ready list of business and personal journeys per driver.", p: "September 2026" },
  { t: "Monthly cost summary", d: "Fuel, lease, insurance and tax for each vehicle.", p: "September 2026" },
  { t: "Driver safety report", d: "Scores, events and coaching notes for every driver.", p: "Last 30 days" },
  { t: "Vehicle utilisation", d: "Hours used, idle time and days off the road.", p: "Last 30 days" },
  { t: "Working hours", d: "First and last journey of the day for each driver.", p: "This week" },
  { t: "Compliance overview", d: "MOT, service, tax and insurance dates in one place.", p: "Next 90 days" },
];

function Reports() {
  return (
    <>
      <PageHeader eyebrow="Export" title="Reports" sub="Download as PDF or CSV, or have them emailed on the 1st of each month." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <Card key={r.t} className="flex flex-col">
            <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><FileText className="size-5" strokeWidth={1.75} /></span>
            <p className="mt-4 font-medium">{r.t}</p>
            <p className="mt-1 flex-1 text-sm text-muted-foreground">{r.d}</p>
            <div className="mt-5 flex items-center justify-between border-t pt-4 text-xs">
              <span className="text-muted-foreground">{r.p}</span>
              <button onClick={() => toast.success(`${r.t} is downloading`)} className="inline-flex items-center gap-1.5 font-medium text-primary"><Download className="size-3.5" /> Download</button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

import { format, subDays, isSameDay } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { NOW } from "@/data/fleet";

const PRESETS = [7, 14, 30, 90];

export function DateRangePicker({ from, to, onChange }: { from: Date; to: Date; onChange: (f: Date, t: Date) => void }) {
  const today = new Date(NOW);
  const active = isSameDay(to, today) ? PRESETS.find((n) => isSameDay(from, subDays(today, n - 1))) : undefined;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary">
          <CalendarIcon className="size-4 text-muted-foreground" />
          {format(from, "d MMM")} – {format(to, "d MMM yyyy")}
          {active && <span className="hidden text-xs text-muted-foreground sm:inline">· Last {active} days</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent className="flex w-auto gap-0 p-0" align="end">
        <div className="flex flex-col gap-1 border-r p-3">
          <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">Presets</p>
          {PRESETS.map((n) => (
            <button key={n} onClick={() => onChange(subDays(today, n - 1), today)} className={`rounded-md px-3 py-1.5 text-left text-sm transition-colors ${active === n ? "bg-navy text-navy-foreground" : "hover:bg-secondary"}`}>
              Last {n} days
            </button>
          ))}
        </div>
        <Calendar mode="range" numberOfMonths={2} defaultMonth={subDays(to, 31)} selected={{ from, to }} onSelect={(r) => r?.from && onChange(r.from, r.to ?? r.from)} disabled={{ after: today }} className="pointer-events-auto p-3" />
      </PopoverContent>
    </Popover>
  );
}

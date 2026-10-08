import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { ReactNode } from "react";
import { LayoutGrid, Map, Truck, Route as RouteIcon, Users, ShieldCheck, Gauge, Wrench, FileText, PlugZap, Store, Bell, MapPin, LogOut } from "lucide-react";
import logo from "@/assets/floow-logo.svg";
import { issues } from "@/data/fleet";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutGrid },
  { to: "/map", label: "Live map", icon: Map },
  { to: "/vehicles", label: "Vehicles", icon: Truck },
  { to: "/drivers", label: "Drivers", icon: Users },
  { to: "/places", label: "Places", icon: MapPin },
  { to: "/journeys", label: "Journeys", icon: RouteIcon },
  { to: "/scores", label: "Scores", icon: Gauge },
  { to: "/safety", label: "Safety", icon: ShieldCheck },
  { to: "/maintenance", label: "Maintenance", icon: Wrench },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/connections", label: "Connections", icon: PlugZap },
  { to: "/marketplace", label: "Marketplace", icon: Store },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const isMap = useRouterState({ select: (r) => r.location.pathname }) === "/map";
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  const signOut = async () => { await supabase.auth.signOut(); navigate({ to: "/login", replace: true }); };
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-card px-4 py-6 md:flex">
        <Link to="/" className="mb-1 px-2">
          <img src={logo} alt="The Floow" className="h-6 w-auto" />
        </Link>
        <p className="mb-8 px-2 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Fleet</p>
        <nav className="flex flex-1 flex-col gap-0.5">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "!bg-secondary !text-foreground font-medium" }}
            >
              <Icon className="size-4" strokeWidth={1.75} />
              {label}
              {to === "/connections" && (
                <span className="tnum ml-auto rounded-full bg-danger/10 px-1.5 text-[11px] font-semibold text-danger">{issues.length}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 rounded-xl bg-secondary p-3">
          <span className="grid size-8 place-items-center rounded-full bg-navy text-xs font-semibold text-navy-foreground">MH</span>
          <div className="min-w-0 text-xs">
            <p className="truncate font-medium text-foreground">Harrison Electrical Ltd</p>
            <p className="truncate text-muted-foreground">{email || "Signed in"}</p>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur md:px-10">
          <div className="flex items-center gap-3 md:hidden">
            <img src={logo} alt="The Floow" className="h-5" />
          </div>
          <p className="hidden text-xs text-muted-foreground md:block">Friday 2 October 2026 · 10:42 · 6 vehicles · 7 drivers</p>
          <div className="flex items-center gap-1">
          <Link to="/connections" className="relative grid size-9 place-items-center rounded-full hover:bg-secondary" aria-label="Alerts">
            <Bell className="size-4" strokeWidth={1.75} />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-danger" />
          </Link>
          <button onClick={signOut} aria-label="Sign out" title="Sign out" className="grid size-9 place-items-center rounded-full hover:bg-secondary">
            <LogOut className="size-4" strokeWidth={1.75} />
          </button>
          </div>
        </header>
        <nav className="sticky top-14 z-10 flex gap-1 overflow-x-auto border-b bg-background/90 px-4 py-2 backdrop-blur [scrollbar-width:none] md:hidden">
          {NAV.map(({ to, label }) => (
            <Link key={to} to={to} activeOptions={{ exact: to === "/" }} className="whitespace-nowrap rounded-full px-3.5 py-2 text-sm text-muted-foreground" activeProps={{ className: "!bg-secondary !text-foreground" }}>
              {label}
            </Link>
          ))}
        </nav>
        <main className={`mx-auto w-full min-w-0 flex-1 ${isMap ? "max-w-none" : "max-w-[1680px]"} px-4 py-6 animate-in fade-in duration-300 md:px-10 md:py-10`}>{children}</main>
      </div>
    </div>
  );
}

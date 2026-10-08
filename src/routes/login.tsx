import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Mail, Eye, EyeOff, AlertCircle, ShieldCheck, Navigation, Check, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { isFloowEmail } from "@/lib/email-domain";
import logo from "@/assets/floow-logo.svg";
import symbolWhite from "@/assets/floow-symbol-white.svg";
import hero from "@/assets/road-hero.jpg.asset.json";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in · FloowFleet" },
      { name: "description", content: "Sign in to FloowFleet to see your vehicles, drivers and what needs attention today." },
      { property: "og:title", content: "Sign in · FloowFleet" },
      { property: "og:description", content: "Sign in to FloowFleet to see your vehicles, drivers and what needs attention today." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!isFloowEmail(em)) return setError("Please use your thefloow.com email address.");
    if (pw.length < 8) return setError("Password must be at least 8 characters.");
    setLoading(true);
    setError(null);
    const { error: err } = mode === "signup"
      ? await supabase.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword({ email: em, password: pw });
    if (err) {
      setLoading(false);
      const m = err.message.toLowerCase();
      setError(m.includes("invalid login") ? "That email or password isn't right." : m.includes("already") ? "That email already has an account — sign in instead." : m.includes("pwned") || m.includes("weak") ? "That password is too common. Please choose another." : err.message);
      return;
    }
    setDone(true);
    setTimeout(() => router.navigate({ to: "/" }), 900);
  }

  return (
    <div className="flex min-h-screen flex-col bg-card lg:flex-row">
      <section className="flex min-w-0 flex-1 flex-col px-6 py-6 md:px-14 md:py-10">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-[14px] bg-gradient-to-br from-navy to-primary "><img src={symbolWhite} alt="" className="size-6" /></span>
          <span className="text-[22px] font-bold tracking-tight text-foreground">FloowFleet</span>
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[420px] animate-in fade-in slide-in-from-bottom-2 duration-500">
            {done ? (
              <>
                <span className="mb-7 grid size-[72px] place-items-center rounded-full bg-success/10 text-success"><Check className="size-8" /></span>
                <h1 className="mb-3 text-4xl font-bold leading-none tracking-tight md:text-[44px]">Signed in. <span className="block font-light italic">Opening your fleet.</span></h1>
                <p className="mb-6 text-[15px] text-muted-foreground">Harrison Electrical Ltd · 6 vehicles</p>
                <div className="h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full w-full origin-left animate-[ffgrow_900ms_linear] rounded-full bg-primary" /></div>
              </>
            ) : (
              <>
                <h1 className="mb-3 text-4xl font-bold leading-none tracking-tight md:text-[44px]">{mode === "signin" ? "Welcome back." : "Create your account."} <span className="block font-light italic">Your fleet is waiting.</span></h1>
                <p className="mb-8 text-[15px] leading-relaxed text-muted-foreground">{mode === "signin" ? "Sign in with your thefloow.com email" : "Sign up with your thefloow.com email"} to see where your vehicles are, how your drivers are doing and what needs attention today.</p>
                {error && (
                  <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-2xl bg-danger/10 px-3.5 py-3 text-sm font-semibold text-danger">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />{error}
                  </div>
                )}
                <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
                  <label className="flex flex-col gap-2 text-sm font-semibold">
                    Email
                    <div className="flex h-14 items-center gap-2.5 rounded-2xl bg-secondary px-4 ring-primary transition-shadow focus-within:ring-2">
                      <Mail className="size-4 shrink-0 text-muted-foreground" />
                      <input type="email" autoComplete="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@thefloow.com" className="min-w-0 flex-1 bg-transparent text-base font-normal outline-none" />
                    </div>
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-semibold">
                    Password
                    <div className="flex h-14 items-center gap-2.5 rounded-2xl bg-secondary pl-4 pr-2 ring-primary transition-shadow focus-within:ring-2">
                      <Lock className="size-4 shrink-0 text-muted-foreground" />
                      <input
                        type={show ? "text" : "password"}
                        autoComplete={mode === "signin" ? "current-password" : "new-password"}
                        value={pw}
                        onChange={(e) => setPw(e.target.value)}
                        placeholder={mode === "signin" ? "Your password" : "At least 8 characters"}
                        className="min-w-0 flex-1 bg-transparent text-base font-normal outline-none"
                      />
                      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="grid size-10 place-items-center rounded-xl text-muted-foreground hover:bg-card">
                        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </label>
                  <button type="submit" disabled={loading} className="mt-1 flex h-14 items-center justify-center gap-2.5 rounded-3xl bg-primary text-base font-bold text-primary-foreground transition hover:opacity-90 active:scale-[0.98] disabled:opacity-70">
                    {loading && <Loader2 className="size-4 animate-spin" />}{loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
                  </button>
                </form>
                <p className="mt-7 text-center text-sm text-muted-foreground">
                  {mode === "signin" ? "New to FloowFleet? " : "Already have an account? "}
                  <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }} className="font-semibold text-primary hover:underline">
                    {mode === "signin" ? "Create an account" : "Sign in"}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">Powered by <img src={logo} alt="The Floow" className="h-3.5 w-auto" /></span>
          <span className="flex gap-4"><span>Privacy</span><span>Terms</span><span>Help</span></span>
        </div>
      </section>

      <aside className="relative hidden min-w-0 flex-1 flex-col gap-10 overflow-hidden bg-navy p-14 text-navy-foreground lg:flex">
        <p className="max-w-[560px] text-5xl font-bold leading-none tracking-tight xl:text-6xl">Every vehicle. Every driver. <span className="font-light italic">One clear view.</span></p>
        <div className="relative min-h-[320px] flex-1">
          <div className="absolute inset-0 overflow-hidden rounded-[80px_80px_80px_2000px] bg-primary/40">
            <img src={hero.url} alt="Road at dusk" className="size-full object-cover" />
          </div>
          <div className="absolute right-6 top-7 flex items-center gap-3.5 rounded-[28px] bg-card px-5 py-4 text-foreground shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-700">
            <span className="grid size-11 place-items-center rounded-[14px] bg-secondary text-primary"><ShieldCheck className="size-5" /></span>
            <span><span className="block text-xs text-muted-foreground">Fleet safety score</span><span className="flex items-baseline gap-2"><span className="text-[28px] font-bold tracking-tight">84</span><span className="font-display text-base text-primary">up 2 this month</span></span></span>
          </div>
          <div className="absolute bottom-9 left-10 flex items-center gap-2.5 rounded-full bg-card py-2.5 pl-2.5 pr-4 text-[13px] font-semibold text-foreground shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-700">
            <span className="grid size-7 place-items-center rounded-full bg-success text-card"><Navigation className="size-3.5" /></span>YK24 FLE · Driving · 34 mph
          </div>
        </div>
        <div className="flex flex-wrap gap-7 text-sm text-navy-foreground/80">
          <span className="flex items-center gap-2"><Check className="size-4" />Built for fleets of up to 8 vehicles</span>
          <span className="flex items-center gap-2"><Check className="size-4" />Devices, phones or connected cars</span>
        </div>
      </aside>
    </div>
  );
}

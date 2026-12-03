import { useState, type FormEvent } from "react";
import { ArrowRight, BookOpenCheck, Check, Eye, EyeOff, LockKeyhole, Sparkles } from "lucide-react";

type Mode = "login" | "register";
type AuthPayload = Record<string, string>;

interface AuthPageProps {
  onAuthenticate: (mode: Mode, payload: AuthPayload) => Promise<void>;
}

export default function AuthPage({ onAuthenticate }: AuthPageProps) {
  const [mode, setMode] = useState<Mode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload: AuthPayload = {
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };
    if (mode === "register") {
      payload.full_name = String(form.get("full_name") ?? "");
      payload.institute_name = String(form.get("institute_name") ?? "");
    }
    try {
      await onAuthenticate(mode, payload);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[1.06fr_0.94fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#153d31] px-12 py-10 text-white lg:flex lg:flex-col xl:px-20">
        <div className="absolute -right-40 -top-32 h-[30rem] w-[30rem] rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-8 h-[23rem] w-[23rem] rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-32 h-[32rem] w-[32rem] rounded-full bg-[#275b47] opacity-60 blur-3xl" />
        <Brand />
        <div className="relative z-10 my-auto max-w-xl pb-14">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium tracking-wide text-emerald-50">
            <Sparkles size={14} /> Made for the people behind every good class
          </div>
          <h1 className="font-display text-5xl font-medium leading-[1.12] tracking-[-0.04em] xl:text-6xl">A little more room to focus on <span className="text-[#c5e4a8]">teaching.</span></h1>
          <p className="mt-6 max-w-md text-base leading-7 text-emerald-50/75">Bring your institute’s day into one calm, clear workspace — so the important things don’t get lost in the rush.</p>
          <div className="mt-11 max-w-md rounded-3xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-emerald-50/70">YOUR INSTITUTE, AT A GLANCE</p>
                <p className="mt-1.5 text-lg font-semibold">A calmer start to every day</p>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#c5e4a8] text-forest"><BookOpenCheck size={21} /></div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {["Classes", "Students", "Attendance"].map((label, index) => (
                <div key={label} className="rounded-2xl bg-white/10 px-3 py-3.5">
                  <div className="h-2 w-10 rounded-full bg-white/25" />
                  <p className="mt-3 text-lg font-semibold">{index === 0 ? "01" : index === 1 ? "24" : "92%"}</p>
                  <p className="mt-0.5 text-[11px] text-emerald-50/65">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-between text-xs text-emerald-50/55"><span>© {new Date().getFullYear()} ClassPilot</span><span>Built for coaching institutes in India</span></div>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-12 xl:px-20">
        <div className="lg:hidden"><Brand dark /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <div className="mb-8">
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest"><LockKeyhole size={21} /></div>
            <p className="text-sm font-medium text-forest">{mode === "login" ? "Welcome back" : "Your next chapter starts here"}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.035em] text-ink">{mode === "login" ? "Sign in to ClassPilot" : "Set up your institute"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{mode === "login" ? "Pick up right where your team left off." : "Create your workspace and invite your team later."}</p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
            <button type="button" onClick={() => { setMode("login"); setError(""); }} className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition ${mode === "login" ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"}`}>Sign in</button>
            <button type="button" onClick={() => { setMode("register"); setError(""); }} className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition ${mode === "register" ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"}`}>Create an institute</button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === "register" && <>
              <Field label="Your name" name="full_name" placeholder="e.g. Ananya Rao" autoComplete="name" minLength={2} required />
              <Field label="Institute name" name="institute_name" placeholder="e.g. North Star Academy" autoComplete="organization" minLength={2} required />
            </>}
            <Field label="Work email" name="email" placeholder="you@institute.in" autoComplete="email" type="email" required />
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "register" ? 12 : 1} maxLength={128} required placeholder={mode === "register" ? "At least 12 characters" : "Enter your password"} className="form-input pr-12" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 hover:text-slate-700">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
              {mode === "register" && <p className="mt-1.5 text-xs text-slate-400">Use 12+ characters with an uppercase letter, lowercase letter and number.</p>}
            </div>
            {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            <button aria-label={mode === "login" ? "Sign in to workspace" : "Create institute workspace"} disabled={busy} type="submit" className="group flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-ink disabled:cursor-wait disabled:opacity-70">
              {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create workspace"}
              {!busy && <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />}
            </button>
          </form>

          <div className="mt-7 flex items-start gap-2.5 rounded-2xl bg-canvas p-4 text-xs leading-5 text-slate-500">
            <Check size={15} className="mt-0.5 shrink-0 text-forest" />
            <p>Your institute workspace is private. Only your team’s signed-in accounts can access its information.</p>
          </div>
        </div>
        <p className="text-center text-xs text-slate-400 lg:text-right">Need a hand? <a href="mailto:support@classpilot.in" className="font-medium text-forest hover:underline">Talk to our team</a></p>
      </section>
    </main>
  );
}

function Field({ label, name, type = "text", ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  return <div><label htmlFor={name} className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label><input id={name} name={name} type={type} className="form-input" {...props} /></div>;
}

function Brand({ dark = false }: { dark?: boolean }) {
  return <div className={`flex items-center gap-3 ${dark ? "text-ink" : "text-white"}`}><div className={`grid h-10 w-10 place-items-center rounded-[14px] ${dark ? "bg-forest text-white" : "bg-[#c5e4a8] text-forest"}`}><BookOpenCheck size={20} /></div><span className="text-[17px] font-bold tracking-[-0.04em]">ClassPilot</span><span className={`ml-1 rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${dark ? "bg-mint text-forest" : "bg-white/10 text-emerald-50/70"}`}>Workspace</span></div>;
}


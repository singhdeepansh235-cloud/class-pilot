import { useState } from "react";
import {
  BookOpenCheck,
  CalendarDays,
  Check,
  Clock3,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  UsersRound,
  X,
} from "lucide-react";
import type { DashboardSummary } from "../types";

interface DashboardPageProps {
  summary: DashboardSummary;
  onSignOut: () => void;
}

export default function DashboardPage({ summary, onSignOut }: DashboardPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const firstName = summary.user_name.trim().split(/\s+/)[0] || "there";

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {mobileMenuOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col bg-[#153d31] px-5 py-6 text-white transition-transform lg:translate-x-0 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#c5e4a8] text-forest"><BookOpenCheck size={20} /></div><span className="text-[17px] font-bold tracking-[-0.04em]">ClassPilot</span></div>
          <button className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white lg:hidden" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>

        <div className="mt-9 rounded-2xl border border-white/10 bg-white/[0.07] p-3.5">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-50/55">Your institute</p>
          <div className="mt-2 flex w-full items-center gap-3 rounded-xl px-1 py-1 text-left">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#c5e4a8] text-xs font-bold text-forest">{initials(summary.institute_name)}</div>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{summary.institute_name}</span><span className="mt-0.5 block truncate text-[11px] text-emerald-50/55">{summary.user_role} workspace</span></span>
          </div>
        </div>

        <div className="mt-8">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-emerald-50/45">Workspace</p>
          <div aria-current="page" className="flex w-full items-center gap-3 rounded-xl bg-white/[0.13] px-3 py-3 text-sm font-semibold text-white"><LayoutDashboard size={17} className="text-[#c5e4a8]" /> Overview <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#c5e4a8]" /></div>
        </div>

        <div className="mt-auto">
          <div className="mb-4 rounded-2xl bg-[#204c3c] p-4">
            <div className="flex items-center gap-2 text-[#c5e4a8]"><SparkleMark /><span className="text-xs font-semibold">A fresh start</span></div>
            <p className="mt-2 text-xs leading-5 text-emerald-50/70">Your workspace is ready. Your team can sign in and get started.</p>
            <div className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-[#c5e4a8]"><Check size={12} /> Institute set up</div>
          </div>
          <div className="mt-5 border-t border-white/10 pt-4">
            <div className="flex items-center gap-3 rounded-xl px-2 py-2.5"><div className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-[10px] font-semibold">{initials(summary.user_name)}</div><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{summary.user_name}</span><span className="mt-0.5 block text-[10px] capitalize text-emerald-50/55">{summary.user_role}</span></span><button aria-label="Sign out" onClick={onSignOut} className="grid h-8 w-8 place-items-center rounded-lg text-emerald-50/65 hover:bg-white/10 hover:text-white"><LogOut size={16} /></button></div>
          </div>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/75 bg-white/85 px-5 backdrop-blur-md sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button className="rounded-xl border border-slate-200 p-2.5 text-slate-600 lg:hidden" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation"><Menu size={18} /></button>
            <div><p className="text-xs text-slate-400">Workspace <span className="px-1.5">/</span> <span className="text-slate-600">Overview</span></p></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden rounded-full border border-slate-200 bg-white px-3 py-2 text-[11px] font-medium capitalize text-slate-500 sm:inline-flex">{summary.user_role}</span>
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#d9ebd7] text-xs font-bold text-forest">{initials(summary.user_name)}</div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div><p className="text-sm font-medium text-forest">{greeting()}, {firstName} <span aria-hidden="true">✳</span></p><h1 className="mt-1 font-display text-3xl font-semibold tracking-[-0.045em] text-ink sm:text-[34px]">Your institute, in sync.</h1><p className="mt-2 text-sm text-slate-500">Here’s a clear view of what’s happening at <span className="font-medium text-slate-700">{summary.institute_name}</span>.</p></div>
            <span className="inline-flex h-10 items-center gap-2 self-start rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 text-xs font-semibold text-forest sm:self-auto"><Check size={15} /> Workspace ready</span>
          </div>

          <section aria-label="Institute overview" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <MetricCard icon={<GraduationCap size={18} />} title="Students" value={summary.students} detail="Learners across your institute" accent="mint" />
            <MetricCard icon={<CalendarDays size={17} />} title="Classes today" value={summary.classes_today} detail="On your teaching schedule" accent="blue" />
            <MetricCard icon={<Check size={18} />} title="Attendance" value={`${summary.attendance_rate}%`} detail="Today’s attendance rate" accent="peach" />
          </section>

          <section className="mt-6 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
              <div><h2 className="font-display text-lg font-semibold tracking-[-0.025em]">Today’s classes</h2><p className="mt-1 text-xs text-slate-400">Your daily teaching schedule</p></div>
              <div className="mt-6 flex min-h-[206px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#fbfcfa] px-5 py-8 text-center">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest"><CalendarDays size={21} /></div>
                <h3 className="mt-4 text-sm font-semibold text-slate-700">Your schedule is clear</h3>
                <p className="mt-1.5 max-w-xs text-xs leading-5 text-slate-400">Your institute’s schedule will show up here once classes are set up.</p>
              </div>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-400"><Clock3 size={13} /> All times shown in India Standard Time</div>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
              <div><h2 className="font-display text-lg font-semibold tracking-[-0.025em]">Attendance snapshot</h2><p className="mt-1 text-xs text-slate-400">A quick look at today</p></div>
              <div className="mt-7 flex items-center gap-5">
                <div className="relative grid h-[116px] w-[116px] shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#184d3a ${summary.attendance_rate}%, #edf2ee 0)` }}><div className="grid h-[91px] w-[91px] place-items-center rounded-full bg-white"><div className="text-center"><p className="font-display text-2xl font-semibold tracking-tight">{summary.attendance_rate}%</p><p className="mt-0.5 text-[10px] text-slate-400">present</p></div></div></div>
                <div className="space-y-3 text-xs"><div className="flex items-center gap-2.5"><span className="h-2.5 w-2.5 rounded-full bg-forest" /><span className="text-slate-500">Present</span><span className="ml-auto font-semibold text-slate-700">{summary.attendance_rate}%</span></div><div className="flex items-center gap-2.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-200" /><span className="text-slate-500">Not recorded</span><span className="ml-auto font-semibold text-slate-700">{100 - summary.attendance_rate}%</span></div></div>
              </div>
              <div className="mt-7 rounded-2xl bg-canvas p-4"><div className="flex items-center gap-2 text-xs font-semibold text-slate-700"><UsersRound size={15} className="text-forest" /> Attendance tracking</div><p className="mt-1.5 text-[11px] leading-5 text-slate-500">Once classes are underway, this view will help you follow each day’s attendance.</p></div>
            </div>
          </section>

          <section className="mt-5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
            <div><h2 className="font-display text-lg font-semibold tracking-[-0.025em]">Workspace activity</h2><p className="mt-1 text-xs text-slate-400">Recent updates from your institute</p></div>
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#fbfcfa] px-4 py-4">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint text-forest"><Check size={18} /></div>
              <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-slate-700">Your institute workspace is ready</p><p className="mt-1 text-[11px] text-slate-400">You’re signed in as {summary.user_name} · {summary.user_role}</p></div>
              <span className="hidden text-[11px] text-slate-400 sm:inline">Just now</span>
            </div>
          </section>

          <footer className="mt-8 flex flex-col items-center justify-between gap-2 pb-4 text-[11px] text-slate-400 sm:flex-row"><span>ClassPilot helps your coaching institute run a little smoother.</span><span>© {new Date().getFullYear()} ClassPilot</span></footer>
        </main>
      </div>
    </div>
  );
}

function MetricCard({ icon, title, value, detail, accent }: { icon: React.ReactNode; title: string; value: string | number; detail: string; accent: "mint" | "blue" | "peach" }) {
  const iconColor = accent === "mint" ? "bg-mint text-forest" : accent === "blue" ? "bg-sky-50 text-sky-700" : "bg-orange-50 text-orange-700";
  return <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"><div className={`grid h-10 w-10 place-items-center rounded-xl ${iconColor}`}>{icon}</div><p className="mt-5 text-xs font-medium text-slate-400">{title}</p><p className="mt-1 font-display text-[32px] font-semibold leading-none tracking-[-0.045em] text-ink">{value}</p><p className="mt-2 text-[11px] text-slate-500">{detail}</p></div>;
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

function SparkleMark() {
  return <span aria-hidden="true" className="text-sm leading-none">✦</span>;
}


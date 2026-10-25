import { useState } from "react";
import { toast } from "sonner";
import { ArrowUpRight, CheckCircle2, Clock, MoreHorizontal, Sparkles, Send } from "lucide-react";
import flower from "@/assets/flower.png";
import ornament from "@/assets/ornament.png";
import { members, videos, notices, thumbClass, initials, type Notice } from "@/data/mock";

const Title = ({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) => (
  <div className="mb-3 flex items-center justify-between gap-2">
    <h3 className="text-[13px] font-semibold">{children}</h3>
    {right}
  </div>
);

export function WelcomeBanner() {
  return (
    <section className="animate-in-up relative overflow-hidden rounded-2xl bg-lavender p-5 sm:p-6">
      <div className="relative z-10 max-w-sm">
        <h2 className="text-lg font-semibold tracking-tight sm:text-xl">Work’s always better together</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          Add teammates and you'll be able to collaborate and quickly get a sense of what's happening at work.
        </p>
        <button onClick={() => toast.success("Invite link copied")} className="mt-4 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-ink-foreground hover:opacity-90">
          Add member
        </button>
      </div>
      <img src={flower} alt="" width={1024} height={1024} className="animate-float pointer-events-none absolute -right-8 -top-10 h-56 w-56 opacity-90 sm:right-4 sm:h-64 sm:w-64" />
    </section>
  );
}

export function MembersCard() {
  return (
    <section className="card-surface card-hover-lift animate-in-up p-4" style={{ animationDelay: "60ms" }}>
      <Title right={<span className="text-[11px] text-muted-foreground">{members.length}</span>}>Members</Title>
      <div className="flex justify-between gap-2">
        {members.map((m) => (
          <div key={m.name} className="flex min-w-0 flex-col items-center text-center">
            <div className={`grid h-11 w-11 place-items-center rounded-full ${thumbClass[m.tone]} text-xs font-semibold text-violet`}>{initials(m.name)}</div>
            <p className="mt-1.5 w-full truncate text-[11px] font-medium">{m.name.split(" ")[0]}</p>
            <p className="text-[10px] text-muted-foreground">{m.role}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DataCard() {
  return (
    <section className="card-surface card-hover-lift animate-in-up p-4" style={{ animationDelay: "120ms" }}>
      <Title right={<span className="text-[10px] text-muted-foreground">Avg / day</span>}>Data</Title>
      <p className="text-2xl font-bold">7,8h</p>
      <p className="text-[10px] text-muted-foreground">Focus time this week</p>
      <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="w-[48%] bg-primary" /><div className="w-[22%] bg-blush" /><div className="w-[14%] bg-lavender-strong" />
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
        <span><b className="text-foreground">48%</b> Deep</span><span><b className="text-foreground">22%</b> Meet</span><span><b className="text-foreground">14%</b> Admin</span>
      </div>
    </section>
  );
}

export function ImpactCard() {
  const bars = [{ h: "h-14", c: "bg-lavender" }, { h: "h-24", c: "bg-primary" }, { h: "h-16", c: "bg-blush" }];
  return (
    <section className="card-surface card-hover-lift animate-in-up flex flex-col p-4" style={{ animationDelay: "180ms" }}>
      <Title>Impact</Title>
      <div className="flex flex-1 items-end justify-center gap-2.5">
        {bars.map((b, i) => <div key={i} className={`${b.h} ${b.c} w-5 rounded-full transition-transform duration-300 hover:scale-y-110`} />)}
      </div>
      <p className="mt-2 text-center text-[10px] text-muted-foreground">+12% vs last week</p>
    </section>
  );
}

export function StatisticsCard() {
  const [range, setRange] = useState<"Weekly" | "Monthly">("Weekly");
  const v = range === "Weekly" ? { a: 29, b: 32, p: 72, q: 45 } : { a: 118, b: 134, p: 81, q: 38 };
  return (
    <section className="card-surface card-hover-lift animate-in-up p-4" style={{ animationDelay: "120ms" }}>
      <Title right={
        <div className="flex rounded-lg bg-muted p-0.5 text-[11px]">
          {(["Weekly", "Monthly"] as const).map((r) => (
            <button key={r} onClick={() => setRange(r)} className={`rounded-md px-2.5 py-1 ${range === r ? "bg-card font-medium shadow-sm" : "text-muted-foreground"}`}>{r}</button>
          ))}
        </div>}>Statistics</Title>
      <div className="flex gap-6">
        <div><p className="text-3xl font-bold">{v.a}</p><p className="text-[10px] text-muted-foreground">tasks complete</p></div>
        <div><p className="text-3xl font-bold">{v.b}</p><p className="text-[10px] text-muted-foreground">tasks assigned</p></div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-lavender p-3">
          <CheckCircle2 className="h-4 w-4 text-violet" />
          <p className="mt-2 text-[11px] font-medium">Project complete</p>
          <p className="text-lg font-bold">{v.p}%</p>
        </div>
        <div className="rounded-xl bg-muted p-3">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <p className="mt-2 text-[11px] font-medium">Project in progress</p>
          <p className="text-lg font-bold">{v.q}%</p>
        </div>
      </div>
    </section>
  );
}

export function BrainstormWidget() {
  const [text, setText] = useState("");
  return (
    <section className="animate-in-up rounded-2xl bg-ink p-4 text-ink-foreground" style={{ animationDelay: "180ms" }}>
      <div className="mb-3 flex items-center gap-2 text-[12px] font-medium"><Sparkles className="h-3.5 w-3.5 text-lavender-strong" />Breakthrough Brainstorm</div>
      <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; toast("Idea saved to your board (demo)"); setText(""); }} className="flex items-center gap-2 rounded-xl bg-card p-1.5 pl-3">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Drop an idea for the team…" className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground" />
        <button aria-label="Send" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Send className="h-3.5 w-3.5" /></button>
      </form>
    </section>
  );
}

export function FeatureCard() {
  return (
    <section className="card-surface card-hover-lift animate-in-up relative overflow-hidden p-5" style={{ animationDelay: "240ms" }}>
      <div className="relative z-10 max-w-[60%]">
        <h3 className="text-base font-semibold">Unleash Your Potential</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">Summaries, smart search and drafts that help your workspace move faster.</p>
        <button onClick={() => toast("Workspace assistant is coming soon")} className="mt-4 inline-flex items-center gap-1 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90">
          Explore <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>
      <img src={ornament} alt="" loading="lazy" width={1024} height={1024} className="animate-float pointer-events-none absolute -bottom-6 -right-4 h-40 w-40" />
    </section>
  );
}

export function LastVideosPanel() {
  const [all, setAll] = useState(false);
  const list = all ? [...videos, ...videos.map((v) => ({ ...v, title: v.title + " (part 2)" }))] : videos;
  return (
    <section className="card-surface card-hover-lift animate-in-up p-4" style={{ animationDelay: "150ms" }}>
      <Title right={<button onClick={() => setAll(!all)} className="text-[11px] font-medium text-violet hover:underline">{all ? "Show less" : "View all"}</button>}>Last videos</Title>
      <ul className="space-y-3">
        {list.map((v, i) => (
          <li key={i} className="animate-pop flex items-center gap-3" style={{ animationDelay: `${i * 50}ms` }}>
            <div className={`relative h-12 w-[72px] shrink-0 overflow-hidden rounded-lg ${thumbClass[v.tone]}`}>
              {v.image && <img src={v.image} alt="" loading="lazy" className="h-full w-full object-cover" />}
              <span className="absolute bottom-1 right-1 rounded bg-ink/80 px-1 text-[9px] text-ink-foreground">{v.duration}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-[12px] font-medium leading-snug">{v.title}</p>
              <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{v.meta}</p>
            </div>
            <button aria-label="More" onClick={() => toast("Added to queue")} className="shrink-0 text-muted-foreground hover:text-foreground"><MoreHorizontal className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NotificationsPanel() {
  const tabs: Notice["tab"][] = ["Overview", "Shared", "Comments"];
  const [tab, setTab] = useState<Notice["tab"]>("Overview");
  const list = tab === "Overview" ? notices : notices.filter((n) => n.tab === tab);
  return (
    <section className="card-surface card-hover-lift animate-in-up p-4" style={{ animationDelay: "220ms" }}>
      <Title>Notifications</Title>
      <div className="mb-3 flex gap-1 border-b border-border text-[11px]">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-2 pb-2 ${tab === t ? "border-primary font-medium" : "border-transparent text-muted-foreground"}`}>{t}</button>
        ))}
      </div>
      <ul className="divide-y divide-border">
        {list.map((n, i) => (
          <li key={i} className="flex gap-2.5 py-2.5">
            <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${thumbClass[n.tone]} text-[10px] font-semibold text-violet`}>{initials(n.name)}</div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] leading-snug"><b className="font-semibold">{n.name}</b> <span className="text-muted-foreground">{n.text}</span></p>
            </div>
            <span className="shrink-0 text-[10px] text-muted-foreground">{n.time}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

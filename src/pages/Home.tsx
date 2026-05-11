import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getCompany,
  getPlaybooks,
  getSources,
  getRecentDocuments,
  formatRelative,
  departmentLabel,
  sourceLabel,
  type Department,
} from "@/lib/qurey";
import { Activity, AlertTriangle, BookOpen, CheckCircle2, Database, Zap } from "lucide-react";
import { Link } from "react-router-dom";

function BrainScore({ score }: { score: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const dur = 1200;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setDisplay(Math.round(score * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const r = 70;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - display / 100);
  return (
    <div className="relative w-44 h-44">
      <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
        <circle cx="80" cy="80" r={r} stroke="hsl(var(--secondary))" strokeWidth="10" fill="none" />
        <circle
          cx="80"
          cy="80"
          r={r}
          stroke="hsl(var(--primary))"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ filter: "drop-shadow(0 0 12px hsl(var(--primary) / 0.5))", transition: "stroke-dashoffset 0.2s" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-semibold tracking-tight text-gradient">{display}</span>
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
          Brain Health
        </span>
      </div>
    </div>
  );
}

export default function Home() {
  const { data: company } = useQuery({ queryKey: ["company"], queryFn: getCompany });
  const { data: playbooks = [] } = useQuery({ queryKey: ["playbooks"], queryFn: getPlaybooks });
  const { data: sources = [] } = useQuery({ queryKey: ["sources"], queryFn: getSources });
  const { data: recentDocs = [] } = useQuery({ queryKey: ["recent-docs"], queryFn: () => getRecentDocuments(6) });

  const verified = playbooks.filter((p) => p.status === "verified").length;
  const stale = playbooks.filter((p) => p.status === "stale").length;
  const draft = playbooks.filter((p) => p.status === "draft").length;
  const avgConfidence = playbooks.length
    ? Math.round(playbooks.reduce((s, p) => s + (p.confidence ?? 0), 0) / playbooks.length)
    : 0;
  const coverage = Math.round((verified / Math.max(1, playbooks.length)) * 100);
  const brainScore = Math.round(0.5 * avgConfidence + 0.35 * coverage + 0.15 * (stale === 0 ? 100 : Math.max(0, 100 - stale * 8)));

  const depts: Department[] = ["engineering", "support", "finance", "operations"];
  const deptCoverage = depts.map((d) => {
    const dp = playbooks.filter((p) => p.department === d);
    const v = dp.filter((p) => p.status === "verified").length;
    return { dept: d, pct: dp.length ? Math.round((v / dp.length) * 100) : 0, total: dp.length };
  });

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
          {company?.name ?? "—"}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Command center</h1>
        <p className="text-sm text-muted-foreground mt-1">
          A real-time view of the knowledge your agents can act on.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="surface p-6 flex items-center gap-6">
          <BrainScore score={brainScore} />
          <div className="space-y-3 flex-1">
            <Stat label="Playbooks" value={playbooks.length} icon={BookOpen} />
            <Stat label="Coverage" value={`${coverage}%`} icon={CheckCircle2} />
            <Stat label="Avg confidence" value={`${avgConfidence}%`} icon={Zap} />
            {stale > 0 && (
              <div className="flex items-center gap-2 text-xs text-warning">
                <AlertTriangle className="h-3.5 w-3.5" />
                {stale} stale playbook{stale > 1 ? "s" : ""} need verification
              </div>
            )}
          </div>
        </div>

        <div className="surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Department coverage</h3>
            <span className="text-xs text-muted-foreground">% verified</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {deptCoverage.map(({ dept, pct, total }) => (
              <div key={dept} className="rounded-lg border border-border p-4 bg-secondary/20">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium">{departmentLabel[dept]}</span>
                  <span className="text-xs text-muted-foreground">{total} playbooks</span>
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      background: "var(--gradient-amber)",
                    }}
                  />
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xl font-semibold">{pct}%</span>
                  {total === 0 && <span className="text-[10px] text-warning">gap detected</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Recently verified playbooks</h3>
            <Link to="/playbooks" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-border">
            {playbooks.slice(0, 6).map((p) => (
              <Link
                key={p.id}
                to={`/playbooks/${p.id}`}
                className="flex items-center justify-between py-3 surface-hover -mx-3 px-3 rounded"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{p.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {departmentLabel[p.department as Department]} • verified {formatRelative(p.last_verified_at)}
                  </p>
                </div>
                <span className="text-xs tabular-nums text-primary">{p.confidence}%</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <span className="pulse-dot" />
              Live agent activity
            </h3>
          </div>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3"><Activity className="h-4 w-4 text-primary mt-0.5" /><div><p>Support agent answered <span className="text-foreground">"refund policy"</span></p><p className="text-xs text-muted-foreground">cited 3 sources • 12s ago</p></div></li>
            <li className="flex gap-3"><Database className="h-4 w-4 text-primary mt-0.5" /><div><p>Slack ingested 14 new threads</p><p className="text-xs text-muted-foreground">2m ago</p></div></li>
            <li className="flex gap-3"><CheckCircle2 className="h-4 w-4 text-success mt-0.5" /><div><p>Production deployment verified</p><p className="text-xs text-muted-foreground">by Dan W • 9m ago</p></div></li>
            <li className="flex gap-3"><AlertTriangle className="h-4 w-4 text-warning mt-0.5" /><div><p>Expense reimbursement marked stale</p><p className="text-xs text-muted-foreground">120 days since verification</p></div></li>
          </ul>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Latest documents ingested</h3>
            <Link to="/sources" className="text-xs text-primary hover:underline">Sources</Link>
          </div>
          <ul className="space-y-3">
            {recentDocs.map((d) => (
              <li key={d.id} className="text-sm">
                <p className="truncate">{d.title}</p>
                <p className="text-xs text-muted-foreground">
                  {sourceLabel[(d.source as any)?.type as keyof typeof sourceLabel] ?? "Source"} • {d.reference} • {formatRelative(d.ingested_at)}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="surface p-6">
          <h3 className="text-sm font-semibold mb-2">Gaps detected</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Operational areas with no verified playbook yet.
          </p>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between border border-border rounded-lg p-3 bg-secondary/20">
              <span>Customer data deletion (GDPR)</span><span className="text-warning text-xs">no playbook</span>
            </li>
            <li className="flex justify-between border border-border rounded-lg p-3 bg-secondary/20">
              <span>SOC 2 evidence collection</span><span className="text-warning text-xs">draft only</span>
            </li>
            <li className="flex justify-between border border-border rounded-lg p-3 bg-secondary/20">
              <span>Outbound sales sequence</span><span className="text-warning text-xs">undocumented</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: React.ReactNode; icon: any }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}

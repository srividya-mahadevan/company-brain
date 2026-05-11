import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getPlaybooks, departmentLabel, formatRelative, type Department, type PlaybookStatus } from "@/lib/qurey";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const statuses: PlaybookStatus[] = ["verified", "draft", "stale"];

export default function Playbooks() {
  const { data: playbooks = [] } = useQuery({ queryKey: ["playbooks"], queryFn: getPlaybooks });
  const [dept, setDept] = useState<Department | "all">("all");
  const [status, setStatus] = useState<PlaybookStatus | "all">("all");

  const filtered = useMemo(
    () => playbooks.filter((p) =>
      (dept === "all" || p.department === dept) &&
      (status === "all" || p.status === status)
    ),
    [playbooks, dept, status]
  );

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Playbooks</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Every operational procedure your agents can rely on.
          </p>
        </div>
        <Button asChild variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Link to="/playbooks/new"><Plus className="h-4 w-4 mr-1.5" />New playbook</Link>
        </Button>
      </div>

      <div className="surface p-3 flex flex-wrap gap-2 items-center">
        <span className="text-xs text-muted-foreground px-2">Filter:</span>
        <FilterChip active={dept === "all"} onClick={() => setDept("all")}>All departments</FilterChip>
        {(["engineering", "support", "finance", "operations"] as Department[]).map((d) => (
          <FilterChip key={d} active={dept === d} onClick={() => setDept(d)}>
            {departmentLabel[d]}
          </FilterChip>
        ))}
        <div className="w-px h-5 bg-border mx-1" />
        <FilterChip active={status === "all"} onClick={() => setStatus("all")}>All status</FilterChip>
        {statuses.map((s) => (
          <FilterChip key={s} active={status === s} onClick={() => setStatus(s)}>
            <span className="capitalize">{s}</span>
          </FilterChip>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <Link
            key={p.id}
            to={`/playbooks/${p.id}`}
            className="surface p-5 group hover:border-primary/40 transition-colors block animate-in-up"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                {departmentLabel[p.department as Department]}
              </span>
              <StatusBadge status={p.status as PlaybookStatus} />
            </div>
            <h3 className="text-base font-semibold leading-snug group-hover:text-primary transition-colors">
              {p.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1.5 min-h-[2.5rem]">
              {p.description}
            </p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {(p.owner as any)?.name ?? "Unassigned"} • {formatRelative(p.last_verified_at)}
              </span>
              <Confidence value={p.confidence ?? 0} />
            </div>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-muted-foreground col-span-full text-center py-12">
            No playbooks match these filters.
          </p>
        )}
      </div>
    </div>
  );
}

function FilterChip({ children, active, onClick }: { children: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
        active ? "bg-primary/15 text-primary border-primary/40" : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary"
      }`}
    >
      {children}
    </button>
  );
}

export function StatusBadge({ status }: { status: PlaybookStatus }) {
  const styles: Record<PlaybookStatus, string> = {
    verified: "bg-success/10 text-success border-success/20",
    draft: "bg-primary/10 text-primary border-primary/20",
    stale: "bg-warning/10 text-warning border-warning/20",
  };
  return (
    <span className={`text-[10px] uppercase tracking-widest border rounded px-1.5 py-0.5 ${styles[status]}`}>
      {status}
    </span>
  );
}

export function Confidence({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1 rounded-full bg-secondary overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: "var(--gradient-amber)" }} />
      </div>
      <span className="text-xs tabular-nums">{value}%</span>
    </div>
  );
}

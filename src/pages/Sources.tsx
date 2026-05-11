import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSources, getRecentDocuments, sourceLabel, formatRelative, type SourceStatus, type SourceType } from "@/lib/qurey";
import { supabase } from "@/integrations/supabase/client";
import { Plug, RefreshCw, MessageSquare, FileText, Github, Mail, BookOpen, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const icons: Record<SourceType, any> = {
  slack: MessageSquare,
  jira: FileText,
  github: Github,
  email: Mail,
  wiki: BookOpen,
  manual: Upload,
};

export default function Sources() {
  const qc = useQueryClient();
  const { data: sources = [] } = useQuery({ queryKey: ["sources"], queryFn: getSources });
  const { data: docs = [] } = useQuery({ queryKey: ["recent-docs-full"], queryFn: () => getRecentDocuments(12) });

  const sync = async (id: string) => {
    await supabase.from("sources").update({ status: "syncing" }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["sources"] });
    setTimeout(async () => {
      await supabase
        .from("sources")
        .update({ status: "active", last_sync_at: new Date().toISOString() })
        .eq("id", id);
      qc.invalidateQueries({ queryKey: ["sources"] });
      toast.success("Source synced");
    }, 1500);
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sources</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Where the company brain pulls its knowledge from.
          </p>
        </div>
        <Button variant="outline" className="border-border">
          <Plug className="h-4 w-4 mr-1.5" /> Add source
        </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((s) => {
          const Icon = icons[s.type as SourceType];
          return (
            <div key={s.id} className="surface p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-secondary border border-border flex items-center justify-center">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{sourceLabel[s.type as SourceType]}</p>
                  </div>
                </div>
                <SourceStatusPill status={s.status as SourceStatus} />
              </div>
              <div className="flex items-baseline justify-between mt-4">
                <span className="text-2xl font-semibold tabular-nums">{s.doc_count.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground">docs ingested</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Last sync {formatRelative(s.last_sync_at)}</span>
                <button
                  onClick={() => sync(s.id)}
                  className="inline-flex items-center gap-1 text-primary hover:text-primary/80"
                  disabled={s.status === "syncing"}
                >
                  <RefreshCw className={`h-3 w-3 ${s.status === "syncing" ? "animate-spin" : ""}`} /> Sync
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="surface p-6">
        <h3 className="text-sm font-semibold mb-4">Recent documents</h3>
        <ul className="divide-y divide-border">
          {docs.map((d) => (
            <li key={d.id} className="py-3 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm truncate">{d.title}</p>
                <p className="text-xs text-muted-foreground truncate">{d.excerpt}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-primary">{sourceLabel[(d.source as any)?.type as SourceType]}</p>
                <p className="text-xs text-muted-foreground">{formatRelative(d.ingested_at)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SourceStatusPill({ status }: { status: SourceStatus }) {
  const map: Record<SourceStatus, { label: string; cls: string; pulse?: boolean }> = {
    active: { label: "Active", cls: "text-success border-success/20 bg-success/10" },
    syncing: { label: "Syncing", cls: "text-primary border-primary/20 bg-primary/10", pulse: true },
    stale: { label: "Stale", cls: "text-warning border-warning/20 bg-warning/10" },
    error: { label: "Error", cls: "text-destructive border-destructive/20 bg-destructive/10" },
  };
  const { label, cls, pulse } = map[status];
  return (
    <span className={`text-[10px] uppercase tracking-widest border rounded px-1.5 py-0.5 inline-flex items-center gap-1.5 ${cls}`}>
      {pulse && <span className="pulse-dot" />}
      {label}
    </span>
  );
}

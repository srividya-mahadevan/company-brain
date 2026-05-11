import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getPlaybook, departmentLabel, formatRelative, sourceLabel, type Department, type PlaybookStatus } from "@/lib/qurey";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Confidence, StatusBadge } from "./Playbooks";
import { toast } from "sonner";

export default function PlaybookDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data: p, isLoading } = useQuery({
    queryKey: ["playbook", id],
    queryFn: () => getPlaybook(id!),
    enabled: !!id,
  });

  if (isLoading) return <div className="p-8 text-sm text-muted-foreground">Loading…</div>;
  if (!p) return <div className="p-8 text-sm text-muted-foreground">Playbook not found.</div>;

  const markVerified = async () => {
    const { error } = await supabase
      .from("playbooks")
      .update({ status: "verified", last_verified_at: new Date().toISOString() })
      .eq("id", p.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Playbook marked verified");
      qc.invalidateQueries({ queryKey: ["playbook", id] });
      qc.invalidateQueries({ queryKey: ["playbooks"] });
    }
  };

  const steps = ((p as any).steps ?? []).slice().sort((a: any, b: any) => a.step_number - b.step_number);

  return (
    <div className="p-6 lg:p-8 max-w-[1100px] mx-auto space-y-6">
      <button onClick={() => nav(-1)} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
        <ArrowLeft className="h-3 w-3" /> Back
      </button>

      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {departmentLabel[p.department as Department]}
            </span>
            <StatusBadge status={p.status as PlaybookStatus} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{p.title}</h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-2xl">{p.description}</p>
        </div>
        <div className="text-right space-y-2">
          <Confidence value={p.confidence ?? 0} />
          <p className="text-xs text-muted-foreground">
            Last verified {formatRelative(p.last_verified_at)}
          </p>
          <Button size="sm" onClick={markVerified} className="bg-primary text-primary-foreground hover:bg-primary/90">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> Mark verified
          </Button>
        </div>
      </div>

      <div className="surface p-6 space-y-6">
        <h3 className="text-sm font-semibold">Steps</h3>
        <ol className="space-y-5">
          {steps.map((s: any, idx: number) => (
            <li key={s.id} className="flex gap-4">
              <div className="flex-shrink-0 h-7 w-7 rounded-full bg-primary/15 text-primary text-xs font-medium flex items-center justify-center ring-1 ring-primary/30">
                {idx + 1}
              </div>
              <div className="flex-1 space-y-2">
                <p className="text-sm leading-relaxed">{s.instruction}</p>
                {s.citations?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {s.citations.map((c: any) => (
                      <a
                        key={c.id}
                        href={c.document?.url ?? "#"}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] inline-flex items-center gap-1 px-2 py-0.5 rounded bg-secondary/70 border border-border hover:border-primary/40 text-muted-foreground hover:text-foreground transition"
                      >
                        <span className="text-primary">{sourceLabel[c.document?.source?.type as keyof typeof sourceLabel]}</span>
                        <span className="opacity-80">{c.document?.reference}</span>
                        <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="surface p-6">
          <h3 className="text-sm font-semibold mb-3">Owner</h3>
          <p className="text-sm">{(p.owner as any)?.name ?? "Unassigned"}</p>
          <p className="text-xs text-muted-foreground">{(p.owner as any)?.role}</p>
        </div>
        <div className="surface p-6">
          <h3 className="text-sm font-semibold mb-3">Verification history</h3>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>• Verified {formatRelative(p.last_verified_at)}</li>
            <li>• Last edited {formatRelative(p.created_at)}</li>
            <li>• Confidence trending {p.confidence! >= 90 ? "up" : "stable"}</li>
          </ul>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Looking for a related procedure? <Link to="/playbooks" className="text-primary hover:underline">Browse all playbooks</Link>.
      </p>
    </div>
  );
}

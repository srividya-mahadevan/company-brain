import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPlaybooks, getSources, getTeam, sourceLabel, type Department } from "@/lib/qurey";
import { Copy, Terminal } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

const roles = [
  { id: "all", label: "All", dept: null as Department | null },
  { id: "support_agent", label: "Support agent", dept: "support" as Department },
  { id: "engineering_agent", label: "Engineering agent", dept: "engineering" as Department },
  { id: "finance_agent", label: "Finance agent", dept: "finance" as Department },
];

export default function SkillsFile() {
  const [role, setRole] = useState("all");
  const { data: playbooks = [] } = useQuery({ queryKey: ["playbooks"], queryFn: getPlaybooks });
  const { data: sources = [] } = useQuery({ queryKey: ["sources"], queryFn: getSources });
  const { data: team = [] } = useQuery({ queryKey: ["team"], queryFn: getTeam });

  const skills = useMemo(() => {
    const r = roles.find((x) => x.id === role)!;
    const pbs = r.dept ? playbooks.filter((p) => p.department === r.dept) : playbooks;
    return {
      company_context: {
        name: "Meridian Software",
        type: "B2B SaaS collaboration platform",
        team_size: team.length,
      },
      agent_role: role,
      playbooks: pbs.map((p) => ({
        id: p.id,
        title: p.title,
        department: p.department,
        status: p.status,
        confidence: p.confidence,
        owner: (p as any).owner?.name ?? null,
      })),
      sources: sources.map((s) => ({ name: s.name, type: s.type, docs: s.doc_count })),
      last_updated: new Date().toISOString(),
    };
  }, [role, playbooks, sources, team]);

  const json = JSON.stringify(skills, null, 2);

  const copy = () => {
    navigator.clipboard.writeText(json);
    toast.success("Copied to clipboard");
  };

  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const curl = `curl -sX GET "https://${projectId}.supabase.co/functions/v1/context?agent_role=${role}" \\
  -H "apikey: $LOVABLE_PUBLISHABLE_KEY"`;

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Skills File</h1>
        <p className="text-sm text-muted-foreground mt-1">
          The Context API — machine-readable knowledge any AI agent can consume.
        </p>
      </div>

      <Tabs value={role} onValueChange={setRole}>
        <TabsList className="bg-secondary/40 border border-border">
          {roles.map((r) => (
            <TabsTrigger key={r.id} value={r.id}>{r.label}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="surface lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-secondary/20">
            <p className="text-xs font-mono text-muted-foreground">
              <span className="text-success">GET</span> /functions/v1/context
              {role !== "all" && <span>?agent_role={role}</span>}
            </p>
            <button onClick={copy} className="text-xs inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
              <Copy className="h-3 w-3" /> Copy
            </button>
          </div>
          <pre className="text-xs font-mono p-5 overflow-auto max-h-[60vh] leading-relaxed">
            <code dangerouslySetInnerHTML={{ __html: highlight(json) }} />
          </pre>
        </div>

        <div className="space-y-4">
          <div className="surface p-5">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Terminal className="h-4 w-4 text-primary" /> Fetch from an agent
            </h3>
            <pre className="text-[11px] font-mono bg-secondary/40 border border-border p-3 rounded-md overflow-auto whitespace-pre-wrap">{curl}</pre>
            <p className="text-xs text-muted-foreground mt-3">
              Returns the live company brain as JSON. Any AI agent — yours or third-party —
              can read this to act with full company context.
            </p>
          </div>

          <div className="surface p-5 space-y-3">
            <h3 className="text-sm font-semibold">Response sections</h3>
            <ul className="text-xs space-y-2 text-muted-foreground">
              <li><span className="text-foreground font-mono">company_context</span> — identity & shape</li>
              <li><span className="text-foreground font-mono">playbooks</span> — filtered by agent role</li>
              <li><span className="text-foreground font-mono">sources</span> — connected knowledge</li>
              <li><span className="text-foreground font-mono">last_updated</span> — freshness</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function highlight(json: string) {
  return json
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (m) => {
      let cls = "text-primary"; // numbers
      if (/^"/.test(m)) cls = /:$/.test(m) ? "text-foreground" : "text-success";
      else if (/true|false/.test(m)) cls = "text-primary";
      else if (/null/.test(m)) cls = "text-muted-foreground";
      return `<span class="${cls}">${m}</span>`;
    });
}

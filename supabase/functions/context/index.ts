// Context API — returns the Meridian company brain as JSON.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY")!,
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const url = new URL(req.url);
  const role = url.searchParams.get("agent_role");
  const deptMap: Record<string, string> = {
    support_agent: "support",
    engineering_agent: "engineering",
    finance_agent: "finance",
    operations_agent: "operations",
  };
  const dept = role ? deptMap[role] : null;

  const [{ data: company }, { data: sources }, { data: playbooks }] = await Promise.all([
    supabase.from("companies").select("*").limit(1).maybeSingle(),
    supabase.from("sources").select("name, type, status, doc_count, last_sync_at"),
    supabase
      .from("playbooks")
      .select("id, title, department, status, confidence, last_verified_at, steps:playbook_steps(step_number, instruction, citations(document:documents(title, reference, url, source:sources(type))))")
      .order("created_at", { ascending: false }),
  ]);

  const filtered = (playbooks ?? []).filter((p: any) => !dept || p.department === dept);

  const body = {
    company_context: {
      name: company?.name,
      description: company?.description,
    },
    agent_role: role ?? "all",
    playbooks: filtered.map((p: any) => ({
      id: p.id,
      title: p.title,
      department: p.department,
      status: p.status,
      confidence: p.confidence,
      last_verified_at: p.last_verified_at,
      steps: (p.steps ?? [])
        .sort((a: any, b: any) => a.step_number - b.step_number)
        .map((s: any) => ({
          step: s.step_number,
          instruction: s.instruction,
          citations: (s.citations ?? []).map((c: any) => ({
            source: c.document?.source?.type,
            reference: c.document?.reference,
            title: c.document?.title,
            url: c.document?.url,
          })),
        })),
    })),
    sources,
    last_updated: new Date().toISOString(),
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});

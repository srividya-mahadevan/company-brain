// Agent chat — answers business questions citing real Meridian playbooks/docs.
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

  try {
    const { question } = await req.json();
    if (!question || typeof question !== "string") {
      return new Response(JSON.stringify({ error: "Missing question" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Load all playbooks with steps + citations.
    const { data: playbooks } = await supabase
      .from("playbooks")
      .select(
        "id, title, description, department, status, confidence, steps:playbook_steps(step_number, instruction, citations(document:documents(id, title, reference, url, source:sources(type))))"
      );

    const brain = (playbooks ?? []).map((p: any) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      department: p.department,
      status: p.status,
      confidence: p.confidence,
      steps: (p.steps ?? [])
        .sort((a: any, b: any) => a.step_number - b.step_number)
        .map((s: any) => ({
          step: s.step_number,
          instruction: s.instruction,
          documents: (s.citations ?? []).map((c: any) => ({
            id: c.document?.id,
            title: c.document?.title,
            reference: c.document?.reference,
            url: c.document?.url,
            source_type: c.document?.source?.type,
          })),
        })),
    }));

    const system = `You are the Qurey company brain for Meridian Software, a B2B SaaS collaboration platform.
You answer operational questions from employees and AI agents using ONLY the structured playbooks below.
Style: concise, plainspoken, step-numbered when appropriate. 4-8 sentences max.
At the end of your answer, on its own line, output a JSON array of cited document IDs you actually used, like:
CITATIONS: ["uuid1","uuid2"]
Only cite documents that appear in the playbooks JSON.
If no playbook covers the question, say so honestly.

COMPANY BRAIN JSON:
${JSON.stringify(brain).slice(0, 60000)}`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: question },
        ],
      }),
    });

    if (!aiRes.ok) {
      const txt = await aiRes.text();
      return new Response(JSON.stringify({ error: "AI error", details: txt }), {
        status: aiRes.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiJson = await aiRes.json();
    const raw: string = aiJson.choices?.[0]?.message?.content ?? "";

    // Parse citations.
    let citedIds: string[] = [];
    let answer = raw;
    const match = raw.match(/CITATIONS:\s*(\[[^\]]*\])/i);
    if (match) {
      try {
        citedIds = JSON.parse(match[1]);
      } catch { /* ignore */ }
      answer = raw.replace(match[0], "").trim();
    }

    // Resolve citations to docs.
    let citations: any[] = [];
    if (citedIds.length) {
      const { data: docs } = await supabase
        .from("documents")
        .select("id, title, reference, url, source:sources(type)")
        .in("id", citedIds);
      citations = (docs ?? []).map((d: any) => ({
        id: d.id,
        title: d.title,
        reference: d.reference,
        url: d.url,
        source_type: d.source?.type,
      }));
    }

    return new Response(JSON.stringify({ answer, citations }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message ?? "Server error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

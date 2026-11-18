// Demo actions — the only way the public demo can change data. Each action is narrow and validated.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DEPTS = ["engineering", "support", "finance", "operations"];
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    const { action } = body ?? {};

    if (action === "sync_source" || action === "finish_sync") {
      if (typeof body.id !== "string" || !UUID.test(body.id)) return json({ error: "Invalid id" }, 400);
      const patch = action === "sync_source"
        ? { status: "syncing" }
        : { status: "active", last_sync_at: new Date().toISOString() };
      const { error } = await db.from("sources").update(patch).eq("id", body.id);
      if (error) return json({ error: "Could not update source" }, 500);
      return json({ ok: true });
    }

    if (action === "verify_playbook") {
      if (typeof body.id !== "string" || !UUID.test(body.id)) return json({ error: "Invalid id" }, 400);
      const { error } = await db.from("playbooks")
        .update({ status: "verified", last_verified_at: new Date().toISOString() }).eq("id", body.id);
      if (error) return json({ error: "Could not verify playbook" }, 500);
      return json({ ok: true });
    }

    if (action === "create_playbook") {
      const title = typeof body.title === "string" ? body.title.trim() : "";
      const description = typeof body.description === "string" ? body.description.trim() : "";
      const department = body.department;
      const steps: unknown = body.steps;
      if (!title || title.length > 200) return json({ error: "Title must be 1-200 characters" }, 400);
      if (description.length > 2000) return json({ error: "Description too long" }, 400);
      if (!DEPTS.includes(department)) return json({ error: "Invalid department" }, 400);
      if (!Array.isArray(steps) || steps.length > 30 || steps.some((s) => typeof s !== "string" || s.length > 1000))
        return json({ error: "Invalid steps" }, 400);
      const { data: company } = await db.from("companies").select("id").limit(1).maybeSingle();
      if (!company) return json({ error: "No company" }, 500);
      const { data: pb, error } = await db.from("playbooks")
        .insert({ title, description, department, company_id: company.id, status: "draft", confidence: 80 })
        .select("id").single();
      if (error || !pb) return json({ error: "Could not create playbook" }, 500);
      const clean = (steps as string[]).map((s) => s.trim()).filter(Boolean)
        .map((s, i) => ({ playbook_id: pb.id, step_number: i + 1, instruction: s }));
      if (clean.length) await db.from("playbook_steps").insert(clean);
      return json({ id: pb.id });
    }

    return json({ error: "Unknown action" }, 400);
  } catch {
    return json({ error: "Bad request" }, 400);
  }
});

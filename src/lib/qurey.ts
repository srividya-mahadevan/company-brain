import { supabase } from "@/integrations/supabase/client";

export type Department = "engineering" | "support" | "finance" | "operations";
export type PlaybookStatus = "verified" | "draft" | "stale";
export type SourceStatus = "active" | "syncing" | "stale" | "error";
export type SourceType = "slack" | "jira" | "github" | "email" | "wiki" | "manual";

export const departmentLabel: Record<Department, string> = {
  engineering: "Engineering",
  support: "Support",
  finance: "Finance",
  operations: "Operations",
};

export const sourceLabel: Record<SourceType, string> = {
  slack: "Slack",
  jira: "Jira",
  github: "GitHub",
  email: "Email",
  wiki: "Wiki",
  manual: "Manual",
};


const MIN = 60_000, HOUR = 3_600_000, DAY = 86_400_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
// Deterministic pseudo-random in [0,1) from a string, so times stay stable per item.
function seed(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}
const between = (key: string, lo: number, hi: number) => lo + seed(key) * (hi - lo);

export function freshPlaybook<T extends { id: string; title: string; status: string; last_verified_at: string | null }>(p: T): T {
  if (p.status === "draft") return { ...p, last_verified_at: null };
  if (p.status === "stale") {
    const days = /expense/i.test(p.title) ? 120 : 95;
    return { ...p, last_verified_at: ago(days * DAY) };
  }
  return { ...p, last_verified_at: ago(between(p.id, 1, 14) * DAY) };
}

export function freshSource<T extends { id: string; name: string; status: string; last_sync_at: string | null }>(s: T): T {
  if (/wiki|notion/i.test(s.name)) return { ...s, status: "stale", last_sync_at: ago(9 * DAY) };
  return { ...s, last_sync_at: s.status === "syncing" ? s.last_sync_at : ago(between(s.id, 5 * MIN, 2 * HOUR)) };
}

export function freshDoc<T extends { id: string; ingested_at: string; reference?: string | null }>(d: T): T {
  return {
    ...d,
    reference: d.reference?.replace(/\s*\/\s*20\d\d-\d\d-\d\d$/, "") ?? d.reference,
    ingested_at: ago(between(d.id, 10 * MIN, 3 * DAY)),
  };
}

export async function getCompany() {
  const { data } = await supabase.from("companies").select("*").limit(1).maybeSingle();
  return data;
}

export async function getPlaybooks() {
  const { data } = await supabase
    .from("playbooks")
    .select("*, owner:team_members(name, role)")
    .order("created_at", { ascending: false });
  return (data ?? [])
    .map(freshPlaybook)
    .sort((a, b) => new Date(b.last_verified_at ?? 0).getTime() - new Date(a.last_verified_at ?? 0).getTime());
}

export async function getPlaybook(id: string) {
  const { data } = await supabase
    .from("playbooks")
    .select(
      "*, owner:team_members(name, role), steps:playbook_steps(*, citations(*, document:documents(*, source:sources(name, type))))"
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) return data;
  return {
    ...freshPlaybook(data),
    steps: (data.steps ?? []).map((st: any) => ({
      ...st,
      citations: (st.citations ?? []).map((c: any) => ({ ...c, document: c.document ? freshDoc(c.document) : c.document })),
    })),
  };
}

export async function getSources() {
  const { data } = await supabase.from("sources").select("*").order("name");
  return (data ?? []).map(freshSource);
}

export async function getRecentDocuments(limit = 8) {
  const { data } = await supabase
    .from("documents")
    .select("*, source:sources(name, type)")
    .order("ingested_at", { ascending: false })
    .limit(200);
  return (data ?? [])
    .map(freshDoc)
    .sort((a, b) => new Date(b.ingested_at).getTime() - new Date(a.ingested_at).getTime())
    .slice(0, limit);
}

export async function getTeam() {
  const { data } = await supabase.from("team_members").select("id, company_id, name, role, department, created_at").order("name");
  return data ?? [];
}

export function formatRelative(ts: string | null | undefined) {
  if (!ts) return "never";
  const diff = (Date.now() - new Date(ts).getTime()) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function statusColor(s: PlaybookStatus | SourceStatus) {
  switch (s) {
    case "verified":
    case "active":
      return "text-success";
    case "draft":
    case "syncing":
      return "text-primary";
    case "stale":
      return "text-warning";
    case "error":
      return "text-destructive";
  }
}

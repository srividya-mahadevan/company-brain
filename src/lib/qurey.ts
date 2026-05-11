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

export async function getCompany() {
  const { data } = await supabase.from("companies").select("*").limit(1).maybeSingle();
  return data;
}

export async function getPlaybooks() {
  const { data } = await supabase
    .from("playbooks")
    .select("*, owner:team_members(name, role)")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getPlaybook(id: string) {
  const { data } = await supabase
    .from("playbooks")
    .select(
      "*, owner:team_members(name, role), steps:playbook_steps(*, citations(*, document:documents(*, source:sources(name, type))))"
    )
    .eq("id", id)
    .maybeSingle();
  return data;
}

export async function getSources() {
  const { data } = await supabase.from("sources").select("*").order("name");
  return data ?? [];
}

export async function getRecentDocuments(limit = 8) {
  const { data } = await supabase
    .from("documents")
    .select("*, source:sources(name, type)")
    .order("ingested_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getTeam() {
  const { data } = await supabase.from("team_members").select("*").order("name");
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

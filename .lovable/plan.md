
# Qurey — Company Brain for AI Automation

A focused, single-company MVP modeled on "Meridian Software" that demonstrates how a structured, verified knowledge base can power AI agents. Dark-mode dashboard, deep mock data, live agent chat with citations, and a clean Context API.

## Design system

- Theme: dark mode only
- Palette: charcoal background, warm gray surfaces, one accent (warm amber)
- Typography: clean sans-serif, generous spacing
- Motion: subtle fade/slide transitions, animated Brain Health score, live sync pulses
- No purple, no gradients-as-decoration

## Information architecture

```text
Sidebar (fixed, charcoal)
├── Home          → Brain Health, coverage, activity
├── Playbooks     → list + detail + create
├── Sources       → connected knowledge sources
├── Skills File   → JSON Context API view
├── Agent Chat    → live Q&A with citations
└── Settings      → company profile, members
Top bar: "Meridian Software" • global search • profile menu
```

## 1. Home dashboard

- Hero: Brain Health score (0–100, animated ring) + quick stats (total playbooks, coverage %, staleness alerts)
- Department coverage grid: Engineering, Support, Finance, Ops with % documented
- Recent verifications, upcoming staleness alerts, latest sources synced
- Right rail: live agent activity feed
- "Gaps Detected" alert card listing undocumented operational areas

## 2. Playbooks module

- List view with filters: department, status (verified / draft / stale), confidence score
- Card: title, owner, last verified, confidence %, first-step preview
- Detail page: full steps, source citations (Slack threads, Jira tickets, GitHub, wiki), verification history, "Mark Verified" button
- Create form for new playbooks
- Mini dependency graph showing cross-playbook references

## 3. Sources panel

- Connected sources: Slack, Jira, GitHub, Email, Internal Wiki, Manual Uploads
- Per source: status (active/syncing/stale), doc count, last sync, sync button
- Live-updating "Docs Ingested" counter
- "Add Source" flow listing mock connectors
- Timeline of recently ingested documents per source

## 4. Skills File / Context API view

- Syntax-highlighted JSON response for `/api/context`
- Sections: `company_context`, `playbooks`, `agents`, `last_updated`
- Tabs for agent-role perspectives: Support Agent, Engineering Agent, Finance Agent
- Copy-to-clipboard + cURL example
- Live request/response demo panel

## 5. Agent chat

- Conversational UI; users ask things like "How do we handle refund requests?"
- Step-by-step agent reasoning with inline source badges ("From Slack #support", "From Jira PROJ-1234")
- Clickable citations open the referenced playbook/document
- Right sidebar: "Current Context" — playbooks/docs the agent is actively using
- Streamed, fade-in message rendering with markdown support

## 6. Mock data — Meridian Software

- B2B SaaS collaboration tool
- 4 departments, 8–10 named team members with roles
- 20+ realistic playbooks: incident response, refund handling, pricing exceptions, onboarding, deployment, support escalation, on-call rotation, security review, vendor approval, etc.
- 6 mock sources populated with believable threads, tickets, and docs
- Confidence scores 80–95%, mixed verification recency to show staleness

## 7. Backend (Lovable Cloud)

Tables (with RLS, UUIDs, timestamps):

- `companies`
- `playbooks` (status: verified/draft/stale, confidence 0–100)
- `playbook_steps`
- `sources` (status: active/syncing/error)
- `documents`
- `citations` (links steps ↔ documents)
- `agents`
- `chat_sessions` + `chat_messages`
- `brain_health_metrics`
- View `brain_health` aggregating coverage, freshness, confidence

A seed routine populates all Meridian mock data on first load.

## 8. Context API

Edge function `context` returning machine-readable JSON:

- All playbooks with steps and citations
- Source documents and metadata
- Agent capabilities
- `last_updated` timestamp
- Filter via `?agent_role=support_agent` etc.
- Designed flat and agent-friendly

## 9. Agent chat backend

Edge function `agent-chat` using Lovable AI Gateway:

- Receives the question + selected agent role
- Loads the relevant slice of the Context API
- Streams a structured response: reasoning steps + citations to real `documents`/`playbooks` rows
- Persists session and messages

## 10. Polish

- Animated Brain Health ring
- Pulsing sync indicators on Sources
- Confidence shown as compact progress bars
- Smooth hover states, focus rings, keyboard navigation
- Empty/loading/error states throughout

## Technical notes

- Stack: React + Vite + Tailwind + shadcn, React Router, TanStack Query
- Backend: Lovable Cloud (Supabase) — Postgres + RLS + Edge Functions
- AI: Lovable AI Gateway for the agent chat endpoint
- Routes: `/`, `/playbooks`, `/playbooks/:id`, `/sources`, `/skills`, `/chat`, `/settings`
- Layout uses shadcn `Sidebar` with collapsible icon mode and a persistent top bar
- JSON viewer for Skills File rendered with a lightweight syntax highlighter
- All design tokens defined as HSL CSS variables in `index.css`; no hardcoded colors in components

## Out of scope (intentionally)

- Real third-party integrations (Slack/Jira/GitHub are mocked)
- Multi-tenant onboarding
- Auth/login flows (single company, single workspace)
- Billing

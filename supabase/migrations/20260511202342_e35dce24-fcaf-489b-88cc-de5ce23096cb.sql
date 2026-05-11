
-- Enums
CREATE TYPE public.department AS ENUM ('engineering', 'support', 'finance', 'operations');
CREATE TYPE public.playbook_status AS ENUM ('verified', 'draft', 'stale');
CREATE TYPE public.source_status AS ENUM ('active', 'syncing', 'stale', 'error');
CREATE TYPE public.source_type AS ENUM ('slack', 'jira', 'github', 'email', 'wiki', 'manual');

-- Companies
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Team members
CREATE TABLE public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department department NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Sources
CREATE TABLE public.sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type source_type NOT NULL,
  status source_status NOT NULL DEFAULT 'active',
  doc_count INT NOT NULL DEFAULT 0,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Documents
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES public.sources(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  reference TEXT,                       -- e.g. "#support / PROJ-1234"
  excerpt TEXT,
  url TEXT,
  ingested_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Playbooks
CREATE TABLE public.playbooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  department department NOT NULL,
  owner_id UUID REFERENCES public.team_members(id) ON DELETE SET NULL,
  status playbook_status NOT NULL DEFAULT 'draft',
  confidence INT NOT NULL DEFAULT 80,
  last_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Playbook steps
CREATE TABLE public.playbook_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  playbook_id UUID NOT NULL REFERENCES public.playbooks(id) ON DELETE CASCADE,
  step_number INT NOT NULL,
  instruction TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Citations linking steps -> documents
CREATE TABLE public.citations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  step_id UUID NOT NULL REFERENCES public.playbook_steps(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Chat sessions + messages
CREATE TABLE public.chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  title TEXT,
  agent_role TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL,                  -- 'user' | 'assistant'
  content TEXT NOT NULL,
  citations JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS: enable on all, allow public read; demo data only.
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.playbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.playbook_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Public read policies (demo)
CREATE POLICY "public read companies" ON public.companies FOR SELECT USING (true);
CREATE POLICY "public read members" ON public.team_members FOR SELECT USING (true);
CREATE POLICY "public read sources" ON public.sources FOR SELECT USING (true);
CREATE POLICY "public read docs" ON public.documents FOR SELECT USING (true);
CREATE POLICY "public read playbooks" ON public.playbooks FOR SELECT USING (true);
CREATE POLICY "public read steps" ON public.playbook_steps FOR SELECT USING (true);
CREATE POLICY "public read citations" ON public.citations FOR SELECT USING (true);
CREATE POLICY "public read sessions" ON public.chat_sessions FOR SELECT USING (true);
CREATE POLICY "public read msgs" ON public.chat_messages FOR SELECT USING (true);

-- Allow public writes for demo (chat, mark verified, new playbook)
CREATE POLICY "public insert sessions" ON public.chat_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "public insert msgs" ON public.chat_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "public update playbooks" ON public.playbooks FOR UPDATE USING (true);
CREATE POLICY "public insert playbooks" ON public.playbooks FOR INSERT WITH CHECK (true);
CREATE POLICY "public insert steps" ON public.playbook_steps FOR INSERT WITH CHECK (true);
CREATE POLICY "public update sources" ON public.sources FOR UPDATE USING (true);

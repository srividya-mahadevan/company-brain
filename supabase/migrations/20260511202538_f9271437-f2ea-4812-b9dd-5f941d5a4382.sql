
DO $$
DECLARE
  c_id UUID;
  -- team
  tm_alex UUID; tm_priya UUID; tm_marco UUID; tm_jin UUID; tm_sara UUID;
  tm_dan UUID; tm_lena UUID; tm_omar UUID; tm_riley UUID; tm_kate UUID;
  -- sources
  s_slack UUID; s_jira UUID; s_github UUID; s_email UUID; s_wiki UUID; s_manual UUID;
  -- doc ids we'll reuse
  d1 UUID; d2 UUID; d3 UUID; d4 UUID; d5 UUID; d6 UUID; d7 UUID; d8 UUID;
  d9 UUID; d10 UUID; d11 UUID; d12 UUID; d13 UUID; d14 UUID; d15 UUID;
  d16 UUID; d17 UUID; d18 UUID; d19 UUID; d20 UUID; d21 UUID; d22 UUID;
  d23 UUID; d24 UUID; d25 UUID;
  -- playbook + step ids
  pb UUID; st UUID;
BEGIN
  INSERT INTO public.companies (name, description)
  VALUES ('Meridian Software', 'B2B SaaS collaboration platform for distributed engineering teams.')
  RETURNING id INTO c_id;

  -- Team
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Alex Chen', 'Head of Engineering', 'engineering', 'alex@meridian.dev') RETURNING id INTO tm_alex;
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Priya Raman', 'Support Lead', 'support', 'priya@meridian.dev') RETURNING id INTO tm_priya;
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Marco Bellini', 'SRE', 'engineering', 'marco@meridian.dev') RETURNING id INTO tm_marco;
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Jin Park', 'CFO', 'finance', 'jin@meridian.dev') RETURNING id INTO tm_jin;
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Sara Holm', 'Ops Manager', 'operations', 'sara@meridian.dev') RETURNING id INTO tm_sara;
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Dan Whitley', 'Senior Engineer', 'engineering', 'dan@meridian.dev') RETURNING id INTO tm_dan;
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Lena Garcia', 'Customer Success', 'support', 'lena@meridian.dev') RETURNING id INTO tm_lena;
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Omar Haddad', 'Finance Analyst', 'finance', 'omar@meridian.dev') RETURNING id INTO tm_omar;
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Riley Park', 'People Ops', 'operations', 'riley@meridian.dev') RETURNING id INTO tm_riley;
  INSERT INTO public.team_members (company_id, name, role, department, email) VALUES
    (c_id, 'Kate Olsson', 'Security Lead', 'engineering', 'kate@meridian.dev') RETURNING id INTO tm_kate;

  -- Sources
  INSERT INTO public.sources (company_id, name, type, status, doc_count, last_sync_at)
  VALUES (c_id, 'Slack Workspace', 'slack', 'active', 1248, now() - interval '4 minutes') RETURNING id INTO s_slack;
  INSERT INTO public.sources (company_id, name, type, status, doc_count, last_sync_at)
  VALUES (c_id, 'Jira (Engineering + Support)', 'jira', 'syncing', 532, now() - interval '11 minutes') RETURNING id INTO s_jira;
  INSERT INTO public.sources (company_id, name, type, status, doc_count, last_sync_at)
  VALUES (c_id, 'GitHub Discussions', 'github', 'active', 187, now() - interval '32 minutes') RETURNING id INTO s_github;
  INSERT INTO public.sources (company_id, name, type, status, doc_count, last_sync_at)
  VALUES (c_id, 'Support Email Archive', 'email', 'active', 894, now() - interval '2 hours') RETURNING id INTO s_email;
  INSERT INTO public.sources (company_id, name, type, status, doc_count, last_sync_at)
  VALUES (c_id, 'Internal Wiki (Notion)', 'wiki', 'stale', 312, now() - interval '4 days') RETURNING id INTO s_wiki;
  INSERT INTO public.sources (company_id, name, type, status, doc_count, last_sync_at)
  VALUES (c_id, 'Manual Uploads', 'manual', 'active', 28, now() - interval '1 day') RETURNING id INTO s_manual;

  -- Documents
  INSERT INTO public.documents (source_id, title, reference, excerpt, url, ingested_at) VALUES
    (s_slack, 'Refund thread for enterprise client', '#support / 2024-09-14', 'Priya: For seats above 50 we approve refunds within first 30 days with manager sign-off.', 'https://meridian.slack.com/archives/CSUP/p1', now() - interval '3 days') RETURNING id INTO d1;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_slack, 'P1 incident postmortem chat', '#incidents / 2025-01-08', 'Marco: First step is always to page the on-call via Opsgenie, then post in #incidents.', 'https://meridian.slack.com/archives/CINC/p2') RETURNING id INTO d2;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_slack, 'Pricing exception discussion', '#deals / 2025-02-01', 'Jin: Anything over 15% discount needs CFO approval. Document the reason in Salesforce.', 'https://meridian.slack.com/archives/CDEAL/p3') RETURNING id INTO d3;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_jira, 'INC-204: API outage runbook', 'INC-204', 'Step 1: Acknowledge alert. Step 2: Check status page. Step 3: Roll back last deploy if elevated 5xx.', 'https://meridian.atlassian.net/browse/INC-204') RETURNING id INTO d4;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_jira, 'PROJ-1187: Customer onboarding spec', 'PROJ-1187', 'Onboarding: send welcome email, provision workspace, schedule kickoff within 48h.', 'https://meridian.atlassian.net/browse/PROJ-1187') RETURNING id INTO d5;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_jira, 'SUP-882: Refund policy ticket template', 'SUP-882', 'Template fields: order id, plan, reason code, customer tier, approver.', 'https://meridian.atlassian.net/browse/SUP-882') RETURNING id INTO d6;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_github, 'Deploy workflow README', 'meridian/infra#deploy.md', 'Use the deploy-prod workflow only after CI green and approval from 2 reviewers.', 'https://github.com/meridian/infra') RETURNING id INTO d7;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_github, 'Incident response playbook PR', 'meridian/handbook#142', 'PR introducing the 5-step incident response procedure used company-wide.', 'https://github.com/meridian/handbook/pull/142') RETURNING id INTO d8;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_email, 'Refund approval thread - Acme Co', 'support@meridian / 2025-03-12', 'Approved $4,800 refund for Acme - documented under SUP-1041.', null) RETURNING id INTO d9;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_email, 'Vendor approval chain', 'finance@meridian / 2025-02-22', 'Vendors above $10k/yr require CFO + Ops approval and security review.', null) RETURNING id INTO d10;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_wiki, 'Engineering on-call rotation', 'wiki / oncall', 'Two-week rotations, primary + secondary, handoff every Monday 10:00 UTC.', 'https://notion.so/meridian/oncall') RETURNING id INTO d11;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_wiki, 'Security review checklist', 'wiki / security-review', 'New vendor or feature touching customer data must pass the 12-point security checklist.', 'https://notion.so/meridian/security') RETURNING id INTO d12;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_wiki, 'Customer escalation matrix', 'wiki / escalation', 'Tier 1 -> Tier 2 within 1h, Tier 2 -> Eng on-call within 30m for P1.', 'https://notion.so/meridian/escalation') RETURNING id INTO d13;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_manual, 'Refund policy v3 (signed)', 'policies / refund-v3.pdf', 'Official refund policy approved by leadership Jan 2025.', null) RETURNING id INTO d14;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_slack, 'Bug triage Monday standup', '#eng / 2025-04-02', 'Bugs P0/P1 are triaged within the same business day; P2 within 3 days.', 'https://meridian.slack.com/archives/CENG/p4') RETURNING id INTO d15;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_jira, 'OPS-77: Vendor approval workflow', 'OPS-77', 'Workflow: Request -> Ops review -> Security review -> CFO sign-off.', 'https://meridian.atlassian.net/browse/OPS-77') RETURNING id INTO d16;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_jira, 'HR-31: New hire onboarding', 'HR-31', 'Day 1: laptop, accounts, buddy. Week 1: shadowing. Week 2: first ticket.', 'https://meridian.atlassian.net/browse/HR-31') RETURNING id INTO d17;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_github, 'Release checklist', 'meridian/handbook#release.md', 'Release: tag, changelog, staging soak 2h, prod canary 10%, monitor 30m.', 'https://github.com/meridian/handbook') RETURNING id INTO d18;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_email, 'Customer churn save script', 'success@meridian / 2025-01-19', 'When a customer signals churn, offer 90-day extension + dedicated success call.', null) RETURNING id INTO d19;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_wiki, 'Pricing exception ladder', 'wiki / pricing', 'Up to 10%: AE. 10-15%: Sales lead. 15%+: CFO.', 'https://notion.so/meridian/pricing') RETURNING id INTO d20;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_slack, 'Data breach drill recap', '#security / 2025-03-30', 'Kate: Confirmed our 4-hour disclosure window; legal + comms loop in immediately.', 'https://meridian.slack.com/archives/CSEC/p5') RETURNING id INTO d21;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_jira, 'SUP-1041: Acme refund case', 'SUP-1041', 'Refund processed via Stripe, customer notified, retention call scheduled.', 'https://meridian.atlassian.net/browse/SUP-1041') RETURNING id INTO d22;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_wiki, 'Deployment freeze windows', 'wiki / freeze', 'No prod deploys Fri 16:00 UTC -> Mon 09:00 UTC unless P0 fix.', 'https://notion.so/meridian/freeze') RETURNING id INTO d23;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_email, 'Quarterly business review template', 'success@meridian / 2025-04-10', 'QBR agenda: usage, outcomes, roadmap, expansion, risks.', null) RETURNING id INTO d24;
  INSERT INTO public.documents (source_id, title, reference, excerpt, url) VALUES
    (s_manual, 'Brand voice guide', 'manual / brand.pdf', 'Tone: confident, plainspoken, never hype.', null) RETURNING id INTO d25;

  -- Playbooks (22)
  -- 1
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Handle refund requests', 'How support processes customer refund requests up to enterprise tier.', 'support', tm_priya, 'verified', 94, now() - interval '6 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Confirm the customer identity, order ID, and plan tier.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d6);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'Check refund eligibility against policy v3 (30-day window for first-time refunds).') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d14);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 3, 'For >$1,000 or enterprise, route to manager for approval in Slack #support.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d1), (st, d9);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 4, 'Process refund via Stripe and log under the SUP ticket.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d22);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 5, 'Schedule a retention call within 5 business days.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d19);

  -- 2
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'P1 incident response', 'Steps to take when a P1 production incident is declared.', 'engineering', tm_marco, 'verified', 92, now() - interval '2 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Page the on-call engineer via Opsgenie and post a thread in #incidents.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d2);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'Acknowledge in status page within 5 minutes.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d4);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 3, 'Roll back the most recent deploy if 5xx > 2% for 5 minutes.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d4), (st, d7);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 4, 'Write a postmortem within 48 hours and share in #eng.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d8);

  -- 3
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Pricing exception approval', 'Approval ladder for discount or pricing exceptions.', 'finance', tm_jin, 'verified', 90, now() - interval '20 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Up to 10% discount can be approved by the AE.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d20);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, '10-15% requires Sales lead sign-off documented in Salesforce.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d20), (st, d3);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 3, 'Anything above 15% requires CFO approval and a written justification.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d3);

  -- 4
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Customer onboarding', 'New customer setup from signed contract to kickoff.', 'support', tm_lena, 'verified', 88, now() - interval '12 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Send welcome email with kickoff scheduling link within 4 business hours.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d5);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'Provision workspace and seed example projects.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d5);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 3, 'Run kickoff call within 48 hours; document outcomes in the QBR template.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d24);

  -- 5
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Production deployment', 'Standard release procedure for prod deploys.', 'engineering', tm_dan, 'verified', 93, now() - interval '3 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Wait for CI green and 2 reviewer approvals.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d7);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'Soak release in staging for 2 hours; check error budget.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d18);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 3, 'Canary 10% in prod, monitor for 30 minutes, then ramp 100%.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d18);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 4, 'Respect the Fri 16:00 - Mon 09:00 UTC deploy freeze unless P0.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d23);

  -- 6
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Support escalation', 'When and how to escalate a support case.', 'support', tm_priya, 'verified', 91, now() - interval '8 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Tier 1 escalates to Tier 2 within 1 hour if unresolved.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d13);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'Tier 2 pages Engineering on-call within 30 minutes for P1.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d13);

  -- 7
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Engineering on-call rotation', 'How the eng on-call rotation works.', 'engineering', tm_marco, 'verified', 89, now() - interval '15 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Two-week rotations with primary and secondary engineers.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d11);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'Handoff every Monday 10:00 UTC with documented context.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d11);

  -- 8
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Security review for new vendors', 'Required security review before signing a vendor.', 'engineering', tm_kate, 'verified', 87, now() - interval '25 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Trigger the 12-point security checklist.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d12);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'Document data flow and storage locations.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d12);

  -- 9
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Vendor approval', 'Approval chain for new vendor spend.', 'operations', tm_sara, 'verified', 86, now() - interval '18 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Ops manager reviews scope and budget.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d16);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'Above $10k/yr requires CFO + Ops sign-off and a security review.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d10), (st, d16);

  -- 10
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'New hire onboarding', 'First two weeks for a new hire.', 'operations', tm_riley, 'verified', 88, now() - interval '10 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Day 1: laptop, accounts, assigned buddy.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d17);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'Week 1: shadow customer calls and read core docs.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d17);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 3, 'Week 2: ship a first small ticket.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d17);

  -- 11
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Bug triage', 'How bugs are prioritized and assigned.', 'engineering', tm_dan, 'verified', 85, now() - interval '5 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'P0/P1 triaged within the same business day.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d15);
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 2, 'P2 triaged within 3 business days; P3 weekly.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d15);

  -- 12
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Churn save', 'What to do when a customer signals churn.', 'support', tm_lena, 'verified', 84, now() - interval '22 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Offer a 90-day extension and book a dedicated success call.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d19);

  -- 13
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Data breach disclosure', 'What to do if a data breach is suspected.', 'engineering', tm_kate, 'verified', 90, now() - interval '40 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Disclose to legal and comms within 4 hours.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d21);

  -- 14
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Quarterly business review', 'How to run a QBR with a strategic account.', 'support', tm_lena, 'verified', 83, now() - interval '14 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Cover usage, outcomes, roadmap, expansion, and risks.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d24);

  -- 15 — stale
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Expense reimbursement', 'Employee expense reimbursement.', 'finance', tm_omar, 'stale', 82, now() - interval '120 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Submit via Expensify within 30 days of expense.') RETURNING id INTO st;

  -- 16 — stale
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Office equipment requests', 'Requesting new equipment for remote staff.', 'operations', tm_riley, 'stale', 80, now() - interval '160 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Submit request in Ops Slack and tag People Ops.') RETURNING id INTO st;

  -- 17 — draft
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Trial extension policy', 'Granting trial extensions to evaluation customers.', 'support', tm_priya, 'draft', 78, null)
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Default extension is 14 days, can be doubled with manager approval.') RETURNING id INTO st;

  -- 18 — draft
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'AI feature usage review', 'Quarterly review of AI feature usage and costs.', 'engineering', tm_alex, 'draft', 81, null)
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Pull usage from analytics, compare to cost; flag any 20%+ delta.') RETURNING id INTO st;

  -- 19
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Vendor offboarding', 'Cleanly offboarding a vendor.', 'operations', tm_sara, 'verified', 85, now() - interval '30 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Revoke access, recover data, confirm contract end date.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d10);

  -- 20
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Customer status communication', 'How to communicate during ongoing incidents.', 'support', tm_priya, 'verified', 89, now() - interval '7 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Update status page every 30 minutes during an active P1.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d4);

  -- 21
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Brand voice review', 'Reviewing customer-facing copy against brand voice.', 'operations', tm_sara, 'verified', 82, now() - interval '50 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Read against the brand voice guide: confident, plainspoken, no hype.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d25);

  -- 22
  INSERT INTO public.playbooks (company_id, title, description, department, owner_id, status, confidence, last_verified_at)
  VALUES (c_id, 'Account expansion play', 'Identifying and acting on expansion signals.', 'support', tm_lena, 'verified', 86, now() - interval '17 days')
  RETURNING id INTO pb;
  INSERT INTO public.playbook_steps (playbook_id, step_number, instruction) VALUES
    (pb, 1, 'Trigger if seat utilization > 85% for 14 days.') RETURNING id INTO st;
  INSERT INTO public.citations (step_id, document_id) VALUES (st, d24);

END $$;

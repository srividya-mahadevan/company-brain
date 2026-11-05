import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Send, Sparkles, ExternalLink } from "lucide-react";
import { sourceLabel, getPlaybooks, getSources } from "@/lib/qurey";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

type Citation = {
  id: string;
  title: string;
  reference: string | null;
  source_type: string;
  url: string | null;
  playbook_id?: string | null;
};

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
};

const suggestions = [
  "How do we handle refund requests?",
  "What's our incident response process?",
  "Who approves a 20% pricing discount?",
  "How do we onboard a new customer?",
];

export default function AgentChat() {
  const { data: pbs = [] } = useQuery({ queryKey: ["playbooks"], queryFn: getPlaybooks });
  const { data: srcs = [] } = useQuery({ queryKey: ["sources"], queryFn: getSources });
  const ctx = {
    playbooks: pbs.length,
    sources: srcs.length,
    docs: srcs.reduce((n, s) => n + (s.doc_count ?? 0), 0).toLocaleString(),
    avg: pbs.length ? Math.round(pbs.reduce((n, p) => n + (p.confidence ?? 0), 0) / pbs.length) : 0,
  };
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", content: text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("agent-chat", {
        body: { question: text },
      });
      if (error) throw error;
      const reply: Msg = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.answer ?? "I couldn't form an answer.",
        citations: data.citations ?? [],
      };
      setMessages((m) => [...m, reply]);
    } catch (e: any) {
      toast.error(e.message ?? "Agent failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="border-b border-border px-6 py-4">
          <h1 className="text-lg font-semibold tracking-tight">Agent chat</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Ask anything about how Meridian operates. The agent reads the company brain in real time.
          </p>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-auto px-6 py-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.length === 0 && (
              <div className="text-center py-16 space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Try asking how the company handles common operational questions.
                </p>
                <div className="flex flex-wrap justify-center gap-2 max-w-xl mx-auto">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-primary/40 hover:bg-secondary/40 transition"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end animate-in-up">
                  <div className="max-w-[80%] rounded-2xl px-4 py-2.5 bg-primary text-primary-foreground text-sm">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div key={m.id} className="animate-in-up space-y-3">
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</div>
                  {m.citations && m.citations.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.citations.map((c) => (
                        <a
                          key={c.id}
                          href={c.url ?? "#"}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] inline-flex items-center gap-1 px-2 py-0.5 rounded bg-secondary/70 border border-border hover:border-primary/40 transition"
                        >
                          <span className="text-primary">{sourceLabel[c.source_type as keyof typeof sourceLabel] ?? c.source_type}</span>
                          <span className="text-muted-foreground">{c.reference}</span>
                          <ExternalLink className="h-2.5 w-2.5 opacity-50" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}

            {loading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground animate-in-up">
                <div className="flex gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse [animation-delay:240ms]" />
                </div>
                reading playbooks…
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-border p-4">
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="max-w-3xl mx-auto flex gap-2 items-center surface px-3 py-2"
          >
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the company brain…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="h-8 w-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      <aside className="w-72 border-l border-border hidden lg:block">
        <div className="p-5 space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Current context</p>
          <p className="text-xs text-muted-foreground">
            The agent draws from your live Skills File — {ctx.playbooks} playbooks, {ctx.sources} sources, ~{ctx.docs} indexed
            documents.
          </p>
          <div className="mt-3 space-y-2 text-xs">
            <ContextItem label="Playbooks loaded" value={String(ctx.playbooks)} />
            <ContextItem label="Sources connected" value={String(ctx.sources)} />
            <ContextItem label="Avg confidence" value={`${ctx.avg}%`} />
            <ContextItem label="Brain freshness" value="updated 4m ago" />
          </div>
        </div>
      </aside>
    </div>
  );
}

function ContextItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border border-border rounded-md px-2.5 py-2 bg-secondary/20">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}

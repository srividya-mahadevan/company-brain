import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Department, departmentLabel } from "@/lib/qurey";
import { toast } from "sonner";

export default function NewPlaybook() {
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [department, setDepartment] = useState<Department>("support");
  const [steps, setSteps] = useState<string[]>([""]);
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { data: pb, error } = await supabase.functions.invoke("demo-actions", {
      body: { action: "create_playbook", title, description, department, steps },
    });
    if (error || !pb?.id) { toast.error("Could not create playbook"); setSaving(false); return; }
    toast.success("Playbook created");
    nav(`/playbooks/${pb.id}`);
  };

  return (
    <div className="p-6 lg:p-8 max-w-[800px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New playbook</h1>
        <p className="text-sm text-muted-foreground mt-1">Document a procedure your agents can rely on.</p>
      </div>

      <form onSubmit={save} className="surface p-6 space-y-4">
        <div>
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1" />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Description</label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1" />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Department</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {(["engineering", "support", "finance", "operations"] as Department[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDepartment(d)}
                className={`text-xs px-2.5 py-1 rounded-md border ${
                  department === d
                    ? "bg-primary/15 text-primary border-primary/40"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {departmentLabel[d]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Steps</label>
          <div className="space-y-2 mt-2">
            {steps.map((s, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-xs text-muted-foreground w-5 pt-2">{i + 1}.</span>
                <Input
                  value={s}
                  onChange={(e) => setSteps((arr) => arr.map((x, j) => (j === i ? e.target.value : x)))}
                  placeholder="What should the agent do?"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setSteps((arr) => [...arr, ""])}
              className="text-xs text-primary hover:underline"
            >
              + Add step
            </button>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={() => nav(-1)}>Cancel</Button>
          <Button type="submit" disabled={saving} className="bg-primary text-primary-foreground hover:bg-primary/90">
            {saving ? "Saving…" : "Create playbook"}
          </Button>
        </div>
      </form>
    </div>
  );
}

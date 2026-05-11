import { useQuery } from "@tanstack/react-query";
import { getCompany, getTeam, departmentLabel, type Department } from "@/lib/qurey";

export default function Settings() {
  const { data: company } = useQuery({ queryKey: ["company"], queryFn: getCompany });
  const { data: team = [] } = useQuery({ queryKey: ["team"], queryFn: getTeam });

  return (
    <div className="p-6 lg:p-8 max-w-[1100px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Workspace profile and team.</p>
      </div>

      <div className="surface p-6 space-y-3">
        <h3 className="text-sm font-semibold">Company</h3>
        <p className="text-sm">{company?.name}</p>
        <p className="text-xs text-muted-foreground max-w-2xl">{company?.description}</p>
      </div>

      <div className="surface p-6">
        <h3 className="text-sm font-semibold mb-4">Team ({team.length})</h3>
        <ul className="divide-y divide-border">
          {team.map((m) => (
            <li key={m.id} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-secondary border border-border flex items-center justify-center text-xs font-medium">
                  {m.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                </div>
                <div>
                  <p className="text-sm font-medium">{m.name}</p>
                  <p className="text-xs text-muted-foreground">{m.role}</p>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">{departmentLabel[m.department as Department]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

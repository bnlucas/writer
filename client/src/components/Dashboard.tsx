import { FileText, Layers, AlertTriangle, AlertCircle, CheckCircle2, Clock, PenLine, Lock, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Pack, StructureNode, SpecItem } from "@/data/types";

interface DashboardProps {
  stats: {
    totalNodes: number;
    totalSpecs: number;
    specCountsByType: Record<string, number>;
    statusCounts: Record<string, number>;
    errors: number;
    warnings: number;
    recentNodes: StructureNode[];
    recentSpecs: SpecItem[];
  };
  activePack: Pack | undefined;
  onEnterReview: () => void;
  onSelectNode: (nodeId: string) => void;
}

const statusConfig: Record<string, { label: string; icon: typeof Clock; className: string }> = {
  not_started: { label: "Not Started", icon: Clock, className: "text-muted-foreground" },
  drafted: { label: "Drafted", icon: PenLine, className: "text-chart-1" },
  revised: { label: "Revised", icon: CheckCircle2, className: "text-chart-2" },
  locked: { label: "Locked", icon: Lock, className: "text-chart-4" },
};

export function Dashboard({ stats, activePack, onEnterReview, onSelectNode }: DashboardProps) {
  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-sm text-muted-foreground">
            {activePack?.description || "Overview of your project"}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Nodes</span>
            </div>
            <p className="text-2xl font-bold" data-testid="text-total-nodes">{stats.totalNodes}</p>
          </Card>

          <Card className="p-4 space-y-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Specs</span>
            </div>
            <p className="text-2xl font-bold" data-testid="text-total-specs">{stats.totalSpecs}</p>
          </Card>

          <Card className="p-4 space-y-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-destructive" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Errors</span>
            </div>
            <p className="text-2xl font-bold" data-testid="text-errors">{stats.errors}</p>
          </Card>

          <Card className="p-4 space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-chart-3" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Unknown</span>
            </div>
            <p className="text-2xl font-bold" data-testid="text-warnings">{stats.warnings}</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Card className="p-4 space-y-3">
            <h3 className="text-sm font-semibold">Draft Status</h3>
            <div className="space-y-2">
              {Object.entries(stats.statusCounts).map(([status, count]) => {
                const config = statusConfig[status];
                if (!config) return null;
                const Icon = config.icon;
                const total = stats.totalNodes || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={status} className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${config.className}`} />
                    <span className="text-sm flex-1">{config.label}</span>
                    <span className="text-sm text-muted-foreground">{count}</span>
                    <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <h3 className="text-sm font-semibold">Specs by Type</h3>
            <div className="space-y-2">
              {activePack?.specTypes.map((specType) => {
                const count = stats.specCountsByType[specType.id] || 0;
                return (
                  <div key={specType.id} className="flex items-center gap-3">
                    <span className="text-sm flex-1">{specType.label}</span>
                    <Badge variant="outline" className="no-default-hover-elevate">
                      {count}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-sm font-semibold">Recent Nodes with Drafts</h3>
            <Button size="sm" onClick={onEnterReview} data-testid="button-dashboard-review">
              <BookOpen className="w-3.5 h-3.5 mr-1.5" />
              Review Structure
            </Button>
          </div>
          {stats.recentNodes.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No drafted nodes yet. Start writing to see them here.</p>
          ) : (
            <div className="space-y-1">
              {stats.recentNodes.map((node) => {
                const config = statusConfig[node.draft.status];
                const nodeType = activePack?.structureSchema.nodeTypes.find((nt) => nt.id === node.type);
                return (
                  <button
                    key={node.id}
                    onClick={() => onSelectNode(node.id)}
                    className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-md hover-elevate"
                    data-testid={`button-recent-node-${node.id}`}
                  >
                    <Badge variant="outline" className="text-[10px] no-default-hover-elevate">
                      {nodeType?.label || node.type}
                    </Badge>
                    <span className="text-sm flex-1 truncate">{node.title}</span>
                    {config && (
                      <Badge variant="secondary" className="text-[10px] no-default-hover-elevate">
                        {config.label}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

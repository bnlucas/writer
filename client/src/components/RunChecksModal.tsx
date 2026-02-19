import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { CheckResult, Rule, StructureNode } from "@/data/types";

interface RunChecksModalProps {
  open: boolean;
  onClose: () => void;
  results: CheckResult[];
  rules: Rule[];
  globalRules: Rule[];
  nodes: StructureNode[];
}

const statusConfig = {
  pass: { icon: CheckCircle2, label: "Pass", className: "text-chart-2" },
  fail: { icon: XCircle, label: "Fail", className: "text-destructive" },
  unknown: { icon: HelpCircle, label: "Unknown", className: "text-chart-3" },
};

export function RunChecksModal({ open, onClose, results, rules, globalRules, nodes }: RunChecksModalProps) {
  const allRules = [...rules, ...globalRules];
  const passCount = results.filter((r) => r.status === "pass").length;
  const failCount = results.filter((r) => r.status === "fail").length;
  const unknownCount = results.filter((r) => r.status === "unknown").length;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Check Results</DialogTitle>
          <DialogDescription>
            Results from running all rules against your draft content.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 py-2">
          <Badge variant="outline" className="no-default-hover-elevate gap-1">
            <CheckCircle2 className="w-3 h-3 text-chart-2" />
            {passCount} passed
          </Badge>
          <Badge variant="outline" className="no-default-hover-elevate gap-1">
            <XCircle className="w-3 h-3 text-destructive" />
            {failCount} failed
          </Badge>
          <Badge variant="outline" className="no-default-hover-elevate gap-1">
            <HelpCircle className="w-3 h-3 text-chart-3" />
            {unknownCount} unknown
          </Badge>
        </div>

        <ScrollArea className="max-h-[400px]">
          <div className="space-y-1">
            {results.map((result, idx) => {
              const config = statusConfig[result.status];
              const Icon = config.icon;
              const rule = allRules.find((r) => r.id === result.ruleId);
              const node = result.nodeId ? nodes.find((n) => n.id === result.nodeId) : null;

              return (
                <div key={idx} className="flex items-start gap-2 px-3 py-2 rounded-md">
                  <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${config.className}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">{result.message}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {rule && (
                        <Badge variant="outline" className="text-[9px] no-default-hover-elevate">
                          {rule.severity}
                        </Badge>
                      )}
                      {rule && (
                        <Badge variant="outline" className="text-[9px] no-default-hover-elevate">
                          {rule.scope}
                        </Badge>
                      )}
                      {node && (
                        <span className="text-[10px] text-muted-foreground">
                          in: {node.title}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[9px] shrink-0 no-default-hover-elevate ${config.className}`}
                  >
                    {config.label}
                  </Badge>
                </div>
              );
            })}

            {results.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No checks configured. Add rules with checks to see results.
              </p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

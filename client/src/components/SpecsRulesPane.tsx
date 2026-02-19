import { useState } from "react";
import { Plus, ExternalLink, CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { StructureNode, SpecItem, Rule, Pack } from "@/data/types";

interface SpecsRulesPaneProps {
  node: StructureNode | null;
  specItems: SpecItem[];
  allSpecItems: SpecItem[];
  rules: Rule[];
  globalRules: Rule[];
  activePack: Pack | undefined;
  isReviewed: boolean;
  onMarkReviewed: () => void;
  onOpenSpec: (specId: string) => void;
  onAttachSpec: (nodeId: string, specId: string) => void;
  onDetachSpec: (nodeId: string, specId: string) => void;
}

const severityConfig = {
  error: { icon: AlertCircle, className: "text-destructive" },
  warn: { icon: AlertTriangle, className: "text-chart-3" },
  info: { icon: Info, className: "text-chart-1" },
};

export function SpecsRulesPane({
  node,
  specItems,
  allSpecItems,
  rules,
  globalRules,
  activePack,
  isReviewed,
  onMarkReviewed,
  onOpenSpec,
  onAttachSpec,
  onDetachSpec,
}: SpecsRulesPaneProps) {
  const [attachDialogOpen, setAttachDialogOpen] = useState(false);
  const [selectedAttachSpec, setSelectedAttachSpec] = useState<string>("");

  if (!node) {
    return (
      <div className="w-72 border-l bg-card flex items-center justify-center text-muted-foreground">
        <p className="text-xs text-center px-4">Select a node to view specs and rules</p>
      </div>
    );
  }

  const availableSpecs = allSpecItems.filter(
    (s) => !node.attachedSpecItemIds.includes(s.id)
  );

  const allRules = [...rules, ...globalRules];

  const handleAttach = () => {
    if (selectedAttachSpec && node) {
      onAttachSpec(node.id, selectedAttachSpec);
      setSelectedAttachSpec("");
      setAttachDialogOpen(false);
    }
  };

  return (
    <div className="w-72 border-l bg-card flex flex-col">
      <Tabs defaultValue="specs" className="flex flex-col h-full">
        <TabsList className="mx-3 mt-3 shrink-0">
          <TabsTrigger value="specs" className="flex-1 text-xs" data-testid="tab-specs">
            Specs ({specItems.length})
          </TabsTrigger>
          <TabsTrigger value="rules" className="flex-1 text-xs" data-testid="tab-rules">
            Rules ({allRules.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="specs" className="flex-1 overflow-hidden mt-0 px-3 pb-3">
          <ScrollArea className="h-full">
            <div className="space-y-1 py-2">
              {specItems.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No specs attached to this node
                </p>
              ) : (
                specItems.map((spec) => {
                  const specType = activePack?.specTypes.find((st) => st.id === spec.typeId);
                  return (
                    <div
                      key={spec.id}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-md group hover-elevate"
                    >
                      <button
                        className="flex-1 text-left min-w-0"
                        onClick={() => onOpenSpec(spec.id)}
                        data-testid={`button-spec-${spec.id}`}
                      >
                        <div className="text-xs font-medium truncate">{spec.title}</div>
                        <div className="text-[10px] text-muted-foreground">{specType?.label}</div>
                      </button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="shrink-0 invisible group-hover:visible"
                        onClick={() => onDetachSpec(node.id, spec.id)}
                        data-testid={`button-detach-${spec.id}`}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="shrink-0"
                        onClick={() => onOpenSpec(spec.id)}
                        data-testid={`button-open-spec-${spec.id}`}
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                    </div>
                  );
                })
              )}
            </div>

            <Button
              size="sm"
              variant="outline"
              className="w-full mt-2"
              onClick={() => setAttachDialogOpen(true)}
              disabled={availableSpecs.length === 0}
              data-testid="button-attach-spec"
            >
              <Plus className="w-3 h-3 mr-1.5" />
              Attach Spec
            </Button>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="rules" className="flex-1 overflow-hidden mt-0 px-3 pb-3">
          <ScrollArea className="h-full">
            <div className="space-y-1 py-2">
              {allRules.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No rules for this node
                </p>
              ) : (
                allRules.map((rule) => {
                  const config = severityConfig[rule.severity];
                  const Icon = config.icon;
                  return (
                    <div key={rule.id} className="flex items-start gap-2 px-2 py-1.5 rounded-md">
                      <Icon className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${config.className}`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs">{rule.statement}</p>
                        {rule.hints && rule.hints.length > 0 && (
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {rule.hints[0]}
                          </p>
                        )}
                        <Badge variant="outline" className="text-[9px] mt-1 no-default-hover-elevate">
                          {rule.scope}
                        </Badge>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-3 border-t pt-3">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <Checkbox
                  checked={isReviewed}
                  onCheckedChange={onMarkReviewed}
                  data-testid="checkbox-mark-reviewed"
                />
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Mark as reviewed
                </span>
              </label>
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>

      <Dialog open={attachDialogOpen} onOpenChange={setAttachDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Attach Spec Item</DialogTitle>
            <DialogDescription>Select a spec item to attach to this node.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Select value={selectedAttachSpec} onValueChange={setSelectedAttachSpec}>
              <SelectTrigger data-testid="select-attach-spec">
                <SelectValue placeholder="Choose spec item..." />
              </SelectTrigger>
              <SelectContent>
                {availableSpecs.map((spec) => {
                  const specType = activePack?.specTypes.find((st) => st.id === spec.typeId);
                  return (
                    <SelectItem key={spec.id} value={spec.id}>
                      {spec.title} ({specType?.label})
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <Button
              onClick={handleAttach}
              disabled={!selectedAttachSpec}
              className="w-full"
              data-testid="button-confirm-attach"
            >
              Attach
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

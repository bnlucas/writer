import { useState, useEffect, useRef } from "react";
import { Search, ChevronRight, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { StructureNode, Pack } from "@/data/types";

interface StructureTreeProps {
  nodes: StructureNode[];
  selectedNodeId: string | null;
  activePack: Pack | undefined;
  onSelectNode: (nodeId: string) => void;
}

const statusColors: Record<string, string> = {
  not_started: "bg-muted text-muted-foreground",
  drafted: "bg-chart-1/15 text-chart-1",
  revised: "bg-chart-2/15 text-chart-2",
  locked: "bg-chart-4/15 text-chart-4",
};

const statusLabels: Record<string, string> = {
  not_started: "New",
  drafted: "Draft",
  revised: "Revised",
  locked: "Locked",
};

export function StructureTree({ nodes, selectedNodeId, activePack, onSelectNode }: StructureTreeProps) {
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const listRef = useRef<HTMLDivElement>(null);

  const getNodeDepth = (node: StructureNode): number => {
    if (!node.parentId) return 0;
    const parent = nodes.find((n) => n.id === node.parentId);
    return parent ? getNodeDepth(parent) + 1 : 0;
  };

  const hasChildren = (nodeId: string) => nodes.some((n) => n.parentId === nodeId);

  const isVisible = (node: StructureNode): boolean => {
    if (!node.parentId) return true;
    if (collapsed.has(node.parentId)) return false;
    const parent = nodes.find((n) => n.id === node.parentId);
    return parent ? isVisible(parent) : true;
  };

  const toggleCollapse = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  };

  const buildTree = (parentId: string | null): StructureNode[] => {
    const children = nodes
      .filter((n) => n.parentId === parentId)
      .sort((a, b) => a.order - b.order);
    const result: StructureNode[] = [];
    for (const child of children) {
      result.push(child);
      result.push(...buildTree(child.id));
    }
    return result;
  };

  const orderedNodes = buildTree(null);

  const filteredNodes = search
    ? orderedNodes.filter(
        (n) =>
          n.title.toLowerCase().includes(search.toLowerCase()) ||
          n.summary.toLowerCase().includes(search.toLowerCase())
      )
    : orderedNodes;

  const visibleNodes = search ? filteredNodes : filteredNodes.filter(isVisible);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const currentIdx = visibleNodes.findIndex((n) => n.id === selectedNodeId);

      if (e.key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        const nextIdx = Math.min(currentIdx + 1, visibleNodes.length - 1);
        if (visibleNodes[nextIdx]) onSelectNode(visibleNodes[nextIdx].id);
      } else if (e.key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        const prevIdx = Math.max(currentIdx - 1, 0);
        if (visibleNodes[prevIdx]) onSelectNode(visibleNodes[prevIdx].id);
      } else if (e.key === "Enter" && selectedNodeId) {
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visibleNodes, selectedNodeId, onSelectNode]);

  return (
    <div className="flex flex-col h-full border-r bg-card">
      <div className="p-3 border-b">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Filter nodes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm"
            data-testid="input-search-nodes"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div ref={listRef} className="py-1">
          {visibleNodes.map((node) => {
            const depth = search ? 0 : getNodeDepth(node);
            const isSelected = node.id === selectedNodeId;
            const nodeType = activePack?.structureSchema.nodeTypes.find((nt) => nt.id === node.type);
            const hasKids = hasChildren(node.id);
            const isCollapsed = collapsed.has(node.id);

            return (
              <div
                key={node.id}
                onClick={() => onSelectNode(node.id)}
                role="button"
                tabIndex={0}
                className={`w-full text-left flex items-center gap-1.5 px-2 py-1.5 text-sm transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-accent text-accent-foreground"
                    : "hover-elevate"
                }`}
                style={{ paddingLeft: `${depth * 16 + 8}px` }}
                data-testid={`button-node-${node.id}`}
              >
                {hasKids && !search ? (
                  <span
                    onClick={(e) => toggleCollapse(node.id, e)}
                    role="button"
                    tabIndex={0}
                    className="w-4 h-4 flex items-center justify-center shrink-0 cursor-pointer"
                    data-testid={`button-collapse-${node.id}`}
                  >
                    {isCollapsed ? (
                      <ChevronRight className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </span>
                ) : (
                  <span className="w-4 shrink-0" />
                )}

                <span className="flex-1 truncate">{node.title}</span>

                <Badge
                  variant="outline"
                  className={`text-[9px] px-1.5 py-0 shrink-0 no-default-hover-elevate border-0 ${statusColors[node.draft.status] || ""}`}
                >
                  {statusLabels[node.draft.status] || node.draft.status}
                </Badge>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      <div className="p-2 border-t text-[10px] text-muted-foreground text-center">
        <kbd className="px-1 py-0.5 bg-muted rounded text-[10px]">j</kbd>
        <kbd className="px-1 py-0.5 bg-muted rounded text-[10px] ml-1">k</kbd>
        <span className="ml-1">navigate</span>
      </div>
    </div>
  );
}

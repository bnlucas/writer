import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { StructureNode, Pack, DraftStatus } from "@/data/types";

interface DraftPaneProps {
  node: StructureNode | null;
  activePack: Pack | undefined;
  onUpdateDraft: (nodeId: string, text: string) => void;
  onUpdateStatus: (nodeId: string, status: DraftStatus) => void;
  onNextNode: () => void;
  onPrevNode: () => void;
  hasNext: boolean;
  hasPrev: boolean;
}

const statusOptions: { value: DraftStatus; label: string }[] = [
  { value: "not_started", label: "Not Started" },
  { value: "drafted", label: "Drafted" },
  { value: "revised", label: "Revised" },
  { value: "locked", label: "Locked" },
];

export function DraftPane({
  node,
  activePack,
  onUpdateDraft,
  onUpdateStatus,
  onNextNode,
  onPrevNode,
  hasNext,
  hasPrev,
}: DraftPaneProps) {
  const [localText, setLocalText] = useState("");
  const [copied, setCopied] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalText(node?.draft.text || "");
  }, [node?.id]);

  const handleTextChange = useCallback(
    (value: string) => {
      setLocalText(value);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        if (node) onUpdateDraft(node.id, value);
      }, 500);
    },
    [node, onUpdateDraft]
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleCopyLink = useCallback(() => {
    if (!node) return;
    const url = `${window.location.origin}${window.location.pathname}#${node.id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [node]);

  if (!node) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center space-y-2">
          <p className="text-sm">Select a node to start editing</p>
          <p className="text-xs">Use the tree on the left or press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">j</kbd>/<kbd className="px-1 py-0.5 bg-muted rounded text-xs">k</kbd> to navigate</p>
        </div>
      </div>
    );
  }

  const nodeType = activePack?.structureSchema.nodeTypes.find((nt) => nt.id === node.type);
  const wordCount = localText.trim() ? localText.trim().split(/\s+/).length : 0;
  const charCount = localText.length;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <div className="flex items-center justify-between gap-2 px-4 py-2 border-b flex-wrap">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <Badge variant="outline" className="shrink-0 no-default-hover-elevate">
            {nodeType?.label || node.type}
          </Badge>
          <h2 className="text-sm font-semibold truncate" data-testid="text-node-title">
            {node.title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={node.draft.status}
            onValueChange={(v) => onUpdateStatus(node.id, v as DraftStatus)}
          >
            <SelectTrigger className="w-[130px] h-8 text-xs" data-testid="select-draft-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            size="icon"
            variant="ghost"
            onClick={handleCopyLink}
            data-testid="button-copy-link"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          </Button>
        </div>
      </div>

      {node.summary && (
        <div className="px-4 py-2 text-xs text-muted-foreground border-b bg-muted/30">
          {node.summary}
        </div>
      )}

      <div className="flex-1 p-4 overflow-auto">
        <Textarea
          value={localText}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Start writing..."
          className="min-h-[300px] h-full resize-none border-0 focus-visible:ring-0 text-sm leading-relaxed font-mono"
          data-testid="textarea-draft"
        />
      </div>

      <div className="flex items-center justify-between gap-2 px-4 py-2 border-t flex-wrap">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{wordCount} words</span>
          <span>{charCount} chars</span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={onPrevNode}
            disabled={!hasPrev}
            data-testid="button-prev-node"
          >
            <ChevronLeft className="w-3.5 h-3.5 mr-1" />
            Previous
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onNextNode}
            disabled={!hasNext}
            data-testid="button-next-node"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}

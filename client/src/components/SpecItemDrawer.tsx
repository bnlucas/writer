import { useState, useEffect } from "react";
import { X, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { SpecItem, StructureNode, Pack } from "@/data/types";

interface SpecItemDrawerProps {
  specItem: SpecItem | null;
  open: boolean;
  onClose: () => void;
  activePack: Pack | undefined;
  nodes: StructureNode[];
  onUpdateSpec: (specId: string, updates: Partial<SpecItem>) => void;
}

export function SpecItemDrawer({
  specItem,
  open,
  onClose,
  activePack,
  nodes,
  onUpdateSpec,
}: SpecItemDrawerProps) {
  const [localFields, setLocalFields] = useState<Record<string, any>>({});
  const [localTags, setLocalTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const specType = activePack?.specTypes.find((st) => st.id === specItem?.typeId);

  useEffect(() => {
    if (specItem) {
      setLocalFields({ ...specItem.fields });
      setLocalTags([...specItem.tags]);
    }
  }, [specItem?.id]);

  if (!specItem || !specType) return null;

  const handleFieldChange = (key: string, value: any) => {
    const updated = { ...localFields, [key]: value };
    setLocalFields(updated);
    onUpdateSpec(specItem.id, { fields: updated });
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !localTags.includes(tagInput.trim())) {
      const updated = [...localTags, tagInput.trim()];
      setLocalTags(updated);
      setTagInput("");
      onUpdateSpec(specItem.id, { tags: updated });
    }
  };

  const handleRemoveTag = (tag: string) => {
    const updated = localTags.filter((t) => t !== tag);
    setLocalTags(updated);
    onUpdateSpec(specItem.id, { tags: updated });
  };

  const evidenceNodes = specItem.evidenceLinks
    .map((link) => ({
      ...link,
      node: nodes.find((n) => n.id === link.nodeId),
    }))
    .filter((link) => link.node);

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-lg p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle className="text-base">{specItem.title}</SheetTitle>
          <SheetDescription className="text-xs">
            {specType.label}
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-80px)]">
          <div className="p-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Tags</Label>
              <div className="flex flex-wrap gap-1.5 items-center">
                {localTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="text-[10px] cursor-pointer no-default-hover-elevate"
                    onClick={() => handleRemoveTag(tag)}
                  >
                    {tag}
                    <X className="w-2.5 h-2.5 ml-1" />
                  </Badge>
                ))}
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Add tag..."
                  className="w-24 text-xs inline-flex"
                  data-testid="input-spec-tag"
                />
              </div>
            </div>

            {specType.fields.map((fieldDef) => (
              <div key={fieldDef.key} className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">
                  {fieldDef.label}
                  {fieldDef.required && <span className="text-destructive ml-0.5">*</span>}
                </Label>

                {fieldDef.type === "text" && (
                  <Input
                    value={localFields[fieldDef.key] || ""}
                    onChange={(e) => handleFieldChange(fieldDef.key, e.target.value)}
                    className="text-sm"
                    data-testid={`input-field-${fieldDef.key}`}
                  />
                )}

                {fieldDef.type === "textarea" && (
                  <Textarea
                    value={localFields[fieldDef.key] || ""}
                    onChange={(e) => handleFieldChange(fieldDef.key, e.target.value)}
                    className="text-sm min-h-[80px] resize-none"
                    data-testid={`textarea-field-${fieldDef.key}`}
                  />
                )}

                {fieldDef.type === "select" && (
                  <Select
                    value={localFields[fieldDef.key] || ""}
                    onValueChange={(v) => handleFieldChange(fieldDef.key, v)}
                  >
                    <SelectTrigger className="text-sm" data-testid={`select-field-${fieldDef.key}`}>
                      <SelectValue placeholder={`Select ${fieldDef.label.toLowerCase()}...`} />
                    </SelectTrigger>
                    <SelectContent>
                      {fieldDef.options?.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {fieldDef.type === "tags" && (
                  <div className="space-y-1">
                    {Array.isArray(localFields[fieldDef.key]) ? (
                      <div className="flex flex-wrap gap-1">
                        {(localFields[fieldDef.key] as string[]).map((val: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="text-[10px] no-default-hover-elevate">
                            {val}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">No items</p>
                    )}
                    <Input
                      placeholder={`Add ${fieldDef.label.toLowerCase()}...`}
                      className="text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const val = (e.target as HTMLInputElement).value.trim();
                          if (val) {
                            const current = Array.isArray(localFields[fieldDef.key])
                              ? localFields[fieldDef.key]
                              : [];
                            handleFieldChange(fieldDef.key, [...current, val]);
                            (e.target as HTMLInputElement).value = "";
                          }
                        }
                      }}
                      data-testid={`input-tags-${fieldDef.key}`}
                    />
                  </div>
                )}
              </div>
            ))}

            {evidenceNodes.length > 0 && (
              <div className="space-y-2 pt-2 border-t">
                <Label className="text-xs font-medium text-muted-foreground">Evidence Links</Label>
                <div className="space-y-1.5">
                  {evidenceNodes.map((link, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-2 rounded-md bg-muted/50">
                      <Link2 className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium">{link.node!.title}</p>
                        {link.quote && (
                          <p className="text-[10px] text-muted-foreground mt-0.5 italic">
                            &ldquo;{link.quote}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

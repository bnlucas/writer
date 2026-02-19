import { BookOpen, Code, Play, ShieldCheck, PenTool } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeToggle } from "./ThemeProvider";
import type { Pack } from "@/data/types";

interface TopBarProps {
  projectName: string;
  activePack: Pack | undefined;
  packs: Pack[];
  reviewMode: boolean;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onSwitchPack: (packId: string) => void;
  onToggleReview: () => void;
  onRunChecks: () => void;
}

const packIcons: Record<string, typeof BookOpen> = {
  BookOpen,
  Code,
};

export function TopBar({
  projectName,
  activePack,
  packs,
  reviewMode,
  theme,
  onToggleTheme,
  onSwitchPack,
  onToggleReview,
  onRunChecks,
}: TopBarProps) {
  const PackIcon = activePack ? packIcons[activePack.icon] || PenTool : PenTool;

  return (
    <header className="flex items-center justify-between gap-3 px-4 py-2 border-b bg-card sticky top-0 z-50 flex-wrap">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <PackIcon className="w-5 h-5 text-primary" />
          <h1 className="text-sm font-semibold tracking-tight" data-testid="text-project-name">
            {projectName}
          </h1>
        </div>

        <Select
          value={activePack?.id || ""}
          onValueChange={onSwitchPack}
        >
          <SelectTrigger className="w-[180px]" data-testid="select-pack">
            <SelectValue placeholder="Select pack" />
          </SelectTrigger>
          <SelectContent>
            {packs.map((pack) => (
              <SelectItem key={pack.id} value={pack.id} data-testid={`select-pack-${pack.id}`}>
                {pack.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Button
          onClick={onToggleReview}
          variant={reviewMode ? "default" : "outline"}
          data-testid="button-review-structure"
        >
          <BookOpen className="w-4 h-4 mr-1.5" />
          {reviewMode ? "Exit Review" : "Review Structure"}
        </Button>

        <Button
          variant="outline"
          onClick={onRunChecks}
          data-testid="button-run-checks"
        >
          <ShieldCheck className="w-4 h-4 mr-1.5" />
          Run Checks
        </Button>

        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}

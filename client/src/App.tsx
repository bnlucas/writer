import { useState, useCallback } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useProjectStore } from "@/lib/store";
import { useTheme, ThemeToggle } from "@/components/ThemeProvider";
import { TopBar } from "@/components/TopBar";
import { Dashboard } from "@/components/Dashboard";
import { StructureTree } from "@/components/StructureTree";
import { DraftPane } from "@/components/DraftPane";
import { SpecsRulesPane } from "@/components/SpecsRulesPane";
import { SpecItemDrawer } from "@/components/SpecItemDrawer";
import { RunChecksModal } from "@/components/RunChecksModal";
import type { CheckResult } from "@/data/types";

function App() {
  const { theme, toggleTheme } = useTheme();
  const store = useProjectStore();
  const [openSpecId, setOpenSpecId] = useState<string | null>(null);
  const [checksOpen, setChecksOpen] = useState(false);
  const [checkResults, setCheckResults] = useState<CheckResult[]>([]);

  const selectedNode = store.selectedNodeId
    ? store.data.structureNodes.find((n) => n.id === store.selectedNodeId) || null
    : null;

  const attachedSpecs = selectedNode
    ? store.data.specItems.filter((s) => selectedNode.attachedSpecItemIds.includes(s.id))
    : [];

  const scopedRules = selectedNode
    ? store.data.rules.filter((r) => selectedNode.scopedRuleIds.includes(r.id))
    : [];

  const globalRules = store.activePack?.defaultRules || [];

  const openSpec = openSpecId
    ? store.data.specItems.find((s) => s.id === openSpecId) || null
    : null;

  const handleEnterReview = useCallback(() => {
    store.setReviewMode(true);
    if (!store.selectedNodeId) {
      const ordered = store.getOrderedNodes();
      if (ordered.length > 0) store.setSelectedNodeId(ordered[0].id);
    }
  }, [store]);

  const handleSelectNodeFromDashboard = useCallback((nodeId: string) => {
    store.setReviewMode(true);
    store.setSelectedNodeId(nodeId);
  }, [store]);

  const handleNextNode = useCallback(() => {
    if (store.selectedNodeId) {
      const next = store.getNextNode(store.selectedNodeId);
      if (next) store.setSelectedNodeId(next.id);
    }
  }, [store]);

  const handlePrevNode = useCallback(() => {
    if (store.selectedNodeId) {
      const prev = store.getPrevNode(store.selectedNodeId);
      if (prev) store.setSelectedNodeId(prev.id);
    }
  }, [store]);

  const handleRunChecks = useCallback(() => {
    const results = store.runChecks();
    setCheckResults(results);
    setChecksOpen(true);
  }, [store]);

  const hasNext = store.selectedNodeId ? !!store.getNextNode(store.selectedNodeId) : false;
  const hasPrev = store.selectedNodeId ? !!store.getPrevNode(store.selectedNodeId) : false;

  return (
    <TooltipProvider>
      <div className="flex flex-col h-screen bg-background text-foreground">
        <TopBar
          projectName={store.data.project.name}
          activePack={store.activePack}
          packs={store.packs}
          reviewMode={store.reviewMode}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSwitchPack={store.switchPack}
          onToggleReview={() => {
            if (store.reviewMode) {
              store.setReviewMode(false);
            } else {
              handleEnterReview();
            }
          }}
          onRunChecks={handleRunChecks}
        />

        {store.reviewMode ? (
          <div className="flex flex-1 overflow-hidden">
            <div className="w-64 shrink-0">
              <StructureTree
                nodes={store.data.structureNodes}
                selectedNodeId={store.selectedNodeId}
                activePack={store.activePack}
                onSelectNode={(id) => store.setSelectedNodeId(id)}
              />
            </div>

            <DraftPane
              node={selectedNode}
              activePack={store.activePack}
              onUpdateDraft={store.updateNodeDraft}
              onUpdateStatus={store.updateNodeStatus}
              onNextNode={handleNextNode}
              onPrevNode={handlePrevNode}
              hasNext={hasNext}
              hasPrev={hasPrev}
            />

            <SpecsRulesPane
              node={selectedNode}
              specItems={attachedSpecs}
              allSpecItems={store.data.specItems}
              rules={scopedRules}
              globalRules={globalRules}
              activePack={store.activePack}
              isReviewed={store.selectedNodeId ? store.reviewedNodes.has(store.selectedNodeId) : false}
              onMarkReviewed={() => {
                if (store.selectedNodeId) store.markNodeReviewed(store.selectedNodeId);
              }}
              onOpenSpec={(id) => setOpenSpecId(id)}
              onAttachSpec={store.attachSpecToNode}
              onDetachSpec={store.detachSpecFromNode}
            />
          </div>
        ) : (
          <Dashboard
            stats={store.getDashboardStats()}
            activePack={store.activePack}
            onEnterReview={handleEnterReview}
            onSelectNode={handleSelectNodeFromDashboard}
          />
        )}

        <SpecItemDrawer
          specItem={openSpec}
          open={!!openSpecId}
          onClose={() => setOpenSpecId(null)}
          activePack={store.activePack}
          nodes={store.data.structureNodes}
          onUpdateSpec={store.updateSpecItem}
        />

        <RunChecksModal
          open={checksOpen}
          onClose={() => setChecksOpen(false)}
          results={checkResults}
          rules={store.data.rules}
          globalRules={globalRules}
          nodes={store.data.structureNodes}
        />

        <Toaster />
      </div>
    </TooltipProvider>
  );
}

export default App;

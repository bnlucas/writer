import { useState, useEffect, useCallback, useMemo } from "react";
import type { ProjectData, StructureNode, SpecItem, Rule, CheckResult } from "@/data/types";
import { packs, getPackById } from "@/data/packs";
import { getDefaultProjectData } from "@/data/project";

const STORAGE_KEY = "agnostic-writer-ide";
const REVIEWED_KEY = "agnostic-writer-reviewed";
const DATA_VERSION_KEY = "agnostic-writer-version";
const CURRENT_DATA_VERSION = "2";

function loadFromStorage(): ProjectData | null {
  try {
    const version = localStorage.getItem(DATA_VERSION_KEY);
    if (version !== CURRENT_DATA_VERSION) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(REVIEWED_KEY);
      localStorage.setItem(DATA_VERSION_KEY, CURRENT_DATA_VERSION);
      return null;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function saveToStorage(data: ProjectData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

function loadReviewedNodes(): Set<string> {
  try {
    const raw = localStorage.getItem(REVIEWED_KEY);
    if (raw) return new Set(JSON.parse(raw));
  } catch {}
  return new Set();
}

function saveReviewedNodes(reviewed: Set<string>) {
  try {
    localStorage.setItem(REVIEWED_KEY, JSON.stringify([...reviewed]));
  } catch {}
}

export function useProjectStore() {
  const [data, setData] = useState<ProjectData>(() => {
    return loadFromStorage() || getDefaultProjectData("fiction");
  });
  const [reviewedNodes, setReviewedNodes] = useState<Set<string>>(() => loadReviewedNodes());
  const [reviewMode, setReviewMode] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const activePack = useMemo(() => getPackById(data.project.activePackId), [data.project.activePackId]);

  useEffect(() => {
    saveToStorage(data);
  }, [data]);

  useEffect(() => {
    saveReviewedNodes(reviewedNodes);
  }, [reviewedNodes]);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#node-")) {
      const nodeId = hash.slice(1);
      const exists = data.structureNodes.some((n) => n.id === nodeId);
      if (exists) {
        setSelectedNodeId(nodeId);
        setReviewMode(true);
      }
    }
  }, []);

  useEffect(() => {
    if (selectedNodeId && reviewMode) {
      window.location.hash = `#${selectedNodeId}`;
    }
  }, [selectedNodeId, reviewMode]);

  const switchPack = useCallback((packId: string) => {
    const newData = getDefaultProjectData(packId);
    setData(newData);
    setSelectedNodeId(null);
    setReviewedNodes(new Set());
  }, []);

  const updateProjectName = useCallback((name: string) => {
    setData((prev) => ({ ...prev, project: { ...prev.project, name } }));
  }, []);

  const updateNode = useCallback((nodeId: string, updates: Partial<StructureNode>) => {
    setData((prev) => ({
      ...prev,
      structureNodes: prev.structureNodes.map((n) =>
        n.id === nodeId ? { ...n, ...updates } : n
      ),
    }));
  }, []);

  const updateNodeDraft = useCallback((nodeId: string, text: string) => {
    setData((prev) => ({
      ...prev,
      structureNodes: prev.structureNodes.map((n) =>
        n.id === nodeId ? { ...n, draft: { ...n.draft, text } } : n
      ),
    }));
  }, []);

  const updateNodeStatus = useCallback((nodeId: string, status: StructureNode["draft"]["status"]) => {
    setData((prev) => ({
      ...prev,
      structureNodes: prev.structureNodes.map((n) =>
        n.id === nodeId ? { ...n, draft: { ...n.draft, status } } : n
      ),
    }));
  }, []);

  const updateSpecItem = useCallback((specId: string, updates: Partial<SpecItem>) => {
    setData((prev) => ({
      ...prev,
      specItems: prev.specItems.map((s) =>
        s.id === specId ? { ...s, ...updates } : s
      ),
    }));
  }, []);

  const attachSpecToNode = useCallback((nodeId: string, specId: string) => {
    setData((prev) => ({
      ...prev,
      structureNodes: prev.structureNodes.map((n) =>
        n.id === nodeId && !n.attachedSpecItemIds.includes(specId)
          ? { ...n, attachedSpecItemIds: [...n.attachedSpecItemIds, specId] }
          : n
      ),
    }));
  }, []);

  const detachSpecFromNode = useCallback((nodeId: string, specId: string) => {
    setData((prev) => ({
      ...prev,
      structureNodes: prev.structureNodes.map((n) =>
        n.id === nodeId
          ? { ...n, attachedSpecItemIds: n.attachedSpecItemIds.filter((id) => id !== specId) }
          : n
      ),
    }));
  }, []);

  const markNodeReviewed = useCallback((nodeId: string) => {
    setReviewedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const getOrderedNodes = useCallback((): StructureNode[] => {
    const buildTree = (parentId: string | null): StructureNode[] => {
      const children = data.structureNodes
        .filter((n) => n.parentId === parentId)
        .sort((a, b) => a.order - b.order);
      const result: StructureNode[] = [];
      for (const child of children) {
        result.push(child);
        result.push(...buildTree(child.id));
      }
      return result;
    };
    return buildTree(null);
  }, [data.structureNodes]);

  const getNextNode = useCallback((currentId: string): StructureNode | null => {
    const ordered = getOrderedNodes();
    const idx = ordered.findIndex((n) => n.id === currentId);
    if (idx >= 0 && idx < ordered.length - 1) return ordered[idx + 1];
    return null;
  }, [getOrderedNodes]);

  const getPrevNode = useCallback((currentId: string): StructureNode | null => {
    const ordered = getOrderedNodes();
    const idx = ordered.findIndex((n) => n.id === currentId);
    if (idx > 0) return ordered[idx - 1];
    return null;
  }, [getOrderedNodes]);

  const runChecks = useCallback((): CheckResult[] => {
    const results: CheckResult[] = [];
    const allRules = [...data.rules, ...(activePack?.defaultRules || [])];

    for (const rule of allRules) {
      if (rule.scope === "global") {
        if (!rule.checks || rule.checks.length === 0) {
          results.push({ ruleId: rule.id, status: "unknown", message: rule.statement });
          continue;
        }
        let allPass = true;
        let anyFail = false;
        for (const node of data.structureNodes) {
          for (const check of rule.checks) {
            const text = node.draft.text.toLowerCase();
            const value = check.value.toLowerCase();
            if (check.kind === "textIncludes") {
              if (!text.includes(value) && node.draft.text.length > 0) {
                // only fail if there's text that doesn't include the value
              }
            } else if (check.kind === "textExcludes") {
              if (text.includes(value)) {
                anyFail = true;
                results.push({
                  ruleId: rule.id,
                  nodeId: node.id,
                  status: "fail",
                  message: `"${node.title}": text contains "${check.value}"`,
                });
              }
            } else if (check.kind === "regex") {
              try {
                const re = new RegExp(check.value, "i");
                if (!re.test(node.draft.text)) allPass = false;
              } catch {}
            }
          }
        }
        if (!anyFail && rule.checks.some((c) => c.kind === "textExcludes")) {
          results.push({ ruleId: rule.id, status: "pass", message: rule.statement });
        } else if (!anyFail && !allPass) {
          results.push({ ruleId: rule.id, status: "fail", message: rule.statement });
        } else if (!anyFail) {
          results.push({ ruleId: rule.id, status: "pass", message: rule.statement });
        }
      } else {
        const scopedNodes = data.structureNodes.filter((n) => n.scopedRuleIds.includes(rule.id));
        for (const node of scopedNodes) {
          if (!rule.checks || rule.checks.length === 0) {
            results.push({ ruleId: rule.id, nodeId: node.id, status: "unknown", message: `${node.title}: ${rule.statement}` });
            continue;
          }
          let pass = true;
          for (const check of rule.checks) {
            const text = node.draft.text.toLowerCase();
            const value = check.value.toLowerCase();
            if (check.kind === "textIncludes") {
              if (!text.includes(value)) pass = false;
            } else if (check.kind === "textExcludes") {
              if (text.includes(value)) pass = false;
            } else if (check.kind === "regex") {
              try {
                const re = new RegExp(check.value, "i");
                if (!re.test(node.draft.text)) pass = false;
              } catch {}
            }
          }
          results.push({
            ruleId: rule.id,
            nodeId: node.id,
            status: pass ? "pass" : "fail",
            message: `${node.title}: ${rule.statement}`,
          });
        }
      }
    }
    return results;
  }, [data, activePack]);

  const getDashboardStats = useCallback(() => {
    const nodes = data.structureNodes;
    const specs = data.specItems;
    const checks = runChecks();

    const specCountsByType: Record<string, number> = {};
    for (const spec of specs) {
      specCountsByType[spec.typeId] = (specCountsByType[spec.typeId] || 0) + 1;
    }

    const statusCounts: Record<string, number> = {
      not_started: 0,
      drafted: 0,
      revised: 0,
      locked: 0,
    };
    for (const node of nodes) {
      statusCounts[node.draft.status]++;
    }

    return {
      totalNodes: nodes.length,
      totalSpecs: specs.length,
      specCountsByType,
      statusCounts,
      errors: checks.filter((c) => c.status === "fail").length,
      warnings: checks.filter((c) => c.status === "unknown").length,
      recentNodes: nodes.filter((n) => n.draft.text.length > 0).slice(0, 5),
      recentSpecs: specs.slice(0, 5),
    };
  }, [data, runChecks]);

  return {
    data,
    activePack,
    packs,
    reviewMode,
    setReviewMode,
    selectedNodeId,
    setSelectedNodeId,
    reviewedNodes,
    switchPack,
    updateProjectName,
    updateNode,
    updateNodeDraft,
    updateNodeStatus,
    updateSpecItem,
    attachSpecToNode,
    detachSpecFromNode,
    markNodeReviewed,
    getOrderedNodes,
    getNextNode,
    getPrevNode,
    runChecks,
    getDashboardStats,
  };
}

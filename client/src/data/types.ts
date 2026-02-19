export type DraftStatus = "not_started" | "drafted" | "revised" | "locked";
export type Severity = "error" | "warn" | "info";
export type RuleScope = "global" | "node";
export type CheckKind = "textIncludes" | "textExcludes" | "regex";

export interface SpecFieldDef {
  key: string;
  label: string;
  type: "text" | "textarea" | "select" | "tags";
  options?: string[];
  required?: boolean;
}

export interface SpecTypeDef {
  id: string;
  label: string;
  icon: string;
  fields: SpecFieldDef[];
  defaultTags?: string[];
}

export interface NodeTypeDef {
  id: string;
  label: string;
  allowChildren: boolean;
  childTypes?: string[];
}

export interface StructureSchema {
  rootType: string;
  nodeTypes: NodeTypeDef[];
}

export interface DefaultRule {
  id: string;
  severity: Severity;
  scope: RuleScope;
  statement: string;
  hints?: string[];
  checks?: { kind: CheckKind; value: string }[];
}

export interface Pack {
  id: string;
  name: string;
  description: string;
  icon: string;
  specTypes: SpecTypeDef[];
  structureSchema: StructureSchema;
  defaultRules: DefaultRule[];
}

export interface Draft {
  status: DraftStatus;
  text: string;
}

export interface StructureNode {
  id: string;
  type: string;
  title: string;
  summary: string;
  parentId: string | null;
  order: number;
  draft: Draft;
  attachedSpecItemIds: string[];
  scopedRuleIds: string[];
}

export interface EvidenceLink {
  nodeId: string;
  quote?: string;
}

export interface SpecItem {
  id: string;
  typeId: string;
  title: string;
  tags: string[];
  fields: Record<string, any>;
  evidenceLinks: EvidenceLink[];
}

export interface Rule {
  id: string;
  severity: Severity;
  scope: RuleScope;
  statement: string;
  hints?: string[];
  checks?: { kind: CheckKind; value: string }[];
}

export interface Project {
  id: string;
  name: string;
  activePackId: string;
}

export interface ProjectData {
  project: Project;
  structureNodes: StructureNode[];
  specItems: SpecItem[];
  rules: Rule[];
}

export interface CheckResult {
  ruleId: string;
  nodeId?: string;
  status: "pass" | "fail" | "unknown";
  message: string;
}

import type { Pack } from "./types";

export const packs: Pack[] = [
  {
    id: "fiction",
    name: "Fiction Pack",
    description: "For novels, short stories, and creative fiction projects",
    icon: "BookOpen",
    specTypes: [
      {
        id: "character",
        label: "Character",
        icon: "Users",
        fields: [
          { key: "fullName", label: "Full Name", type: "text", required: true },
          { key: "role", label: "Role", type: "select", options: ["Protagonist", "Antagonist", "Supporting", "Minor", "Mentioned"] },
          { key: "age", label: "Age", type: "text" },
          { key: "description", label: "Physical Description", type: "textarea" },
          { key: "motivation", label: "Motivation", type: "textarea" },
          { key: "backstory", label: "Backstory", type: "textarea" },
          { key: "relationships", label: "Relationships", type: "tags" },
        ],
        defaultTags: ["protagonist", "antagonist", "supporting"],
      },
      {
        id: "location",
        label: "Location",
        icon: "MapPin",
        fields: [
          { key: "name", label: "Name", type: "text", required: true },
          { key: "description", label: "Description", type: "textarea" },
          { key: "atmosphere", label: "Atmosphere / Mood", type: "textarea" },
          { key: "significance", label: "Narrative Significance", type: "textarea" },
        ],
        defaultTags: ["indoor", "outdoor", "urban", "rural"],
      },
      {
        id: "object",
        label: "Object",
        icon: "Box",
        fields: [
          { key: "name", label: "Name", type: "text", required: true },
          { key: "description", label: "Description", type: "textarea" },
          { key: "significance", label: "Symbolic Significance", type: "textarea" },
          { key: "owner", label: "Owner / Holder", type: "text" },
        ],
        defaultTags: ["weapon", "artifact", "personal", "magical"],
      },
      {
        id: "fiction-rule",
        label: "Rule / Invariant",
        icon: "ShieldCheck",
        fields: [
          { key: "statement", label: "Rule Statement", type: "textarea", required: true },
          { key: "rationale", label: "Rationale", type: "textarea" },
          { key: "category", label: "Category", type: "select", options: ["World-building", "Character", "Plot", "Continuity", "Style"] },
        ],
        defaultTags: ["continuity", "world-building", "style"],
      },
    ],
    structureSchema: {
      rootType: "part",
      nodeTypes: [
        { id: "part", label: "Part", allowChildren: true, childTypes: ["chapter"] },
        { id: "chapter", label: "Chapter", allowChildren: true, childTypes: ["scene"] },
        { id: "scene", label: "Scene", allowChildren: false },
      ],
    },
    defaultRules: [
      {
        id: "fic-rule-1",
        severity: "warn",
        scope: "global",
        statement: "Every scene should reference at least one named character",
        hints: ["Check that character names appear in scene drafts"],
      },
      {
        id: "fic-rule-2",
        severity: "error",
        scope: "global",
        statement: "Draft text must not contain placeholder brackets like [TODO]",
        checks: [{ kind: "textExcludes", value: "[TODO]" }],
      },
      {
        id: "fic-rule-3",
        severity: "info",
        scope: "global",
        statement: "Consider adding sensory details to each scene",
      },
    ],
  },
  {
    id: "technical",
    name: "Technical Spec Pack",
    description: "For software documentation, API specs, and project planning",
    icon: "Code",
    specTypes: [
      {
        id: "component",
        label: "Component",
        icon: "Layers",
        fields: [
          { key: "name", label: "Component Name", type: "text", required: true },
          { key: "purpose", label: "Purpose", type: "textarea" },
          { key: "dependencies", label: "Dependencies", type: "tags" },
          { key: "status", label: "Status", type: "select", options: ["Planned", "In Progress", "Implemented", "Deprecated"] },
          { key: "notes", label: "Technical Notes", type: "textarea" },
        ],
        defaultTags: ["frontend", "backend", "shared", "infrastructure"],
      },
      {
        id: "requirement",
        label: "Requirement",
        icon: "ClipboardCheck",
        fields: [
          { key: "title", label: "Title", type: "text", required: true },
          { key: "description", label: "Description", type: "textarea", required: true },
          { key: "priority", label: "Priority", type: "select", options: ["Critical", "High", "Medium", "Low"] },
          { key: "acceptance", label: "Acceptance Criteria", type: "textarea" },
        ],
        defaultTags: ["functional", "non-functional", "performance", "security"],
      },
      {
        id: "api-endpoint",
        label: "API Endpoint",
        icon: "Globe",
        fields: [
          { key: "method", label: "HTTP Method", type: "select", options: ["GET", "POST", "PUT", "PATCH", "DELETE"] },
          { key: "path", label: "Path", type: "text", required: true },
          { key: "description", label: "Description", type: "textarea" },
          { key: "requestBody", label: "Request Body Schema", type: "textarea" },
          { key: "responseBody", label: "Response Body Schema", type: "textarea" },
          { key: "auth", label: "Auth Required", type: "select", options: ["Yes", "No", "Optional"] },
        ],
        defaultTags: ["public", "internal", "admin", "deprecated"],
      },
      {
        id: "glossary",
        label: "Term / Glossary",
        icon: "BookA",
        fields: [
          { key: "term", label: "Term", type: "text", required: true },
          { key: "definition", label: "Definition", type: "textarea", required: true },
          { key: "context", label: "Usage Context", type: "textarea" },
          { key: "aliases", label: "Aliases", type: "tags" },
        ],
        defaultTags: ["domain", "technical", "acronym"],
      },
      {
        id: "tech-rule",
        label: "Rule / Invariant",
        icon: "ShieldCheck",
        fields: [
          { key: "statement", label: "Rule Statement", type: "textarea", required: true },
          { key: "rationale", label: "Rationale", type: "textarea" },
          { key: "category", label: "Category", type: "select", options: ["Architecture", "Security", "Performance", "Naming", "Style"] },
        ],
        defaultTags: ["architecture", "security", "style"],
      },
    ],
    structureSchema: {
      rootType: "section",
      nodeTypes: [
        { id: "section", label: "Section", allowChildren: true, childTypes: ["subsection"] },
        { id: "subsection", label: "Subsection", allowChildren: true, childTypes: ["movement"] },
        { id: "movement", label: "Movement", allowChildren: false },
      ],
    },
    defaultRules: [
      {
        id: "tech-rule-1",
        severity: "error",
        scope: "global",
        statement: "All sections must not contain TODO markers",
        checks: [{ kind: "textExcludes", value: "TODO" }],
      },
      {
        id: "tech-rule-2",
        severity: "warn",
        scope: "global",
        statement: "Technical sections should include code examples",
        checks: [{ kind: "textIncludes", value: "```" }],
      },
      {
        id: "tech-rule-3",
        severity: "info",
        scope: "global",
        statement: "Consider referencing relevant API endpoints in implementation sections",
      },
    ],
  },
];

export function getPackById(id: string): Pack | undefined {
  return packs.find((p) => p.id === id);
}

# Agnostic Writer IDE

## Overview
A pack-based writing IDE prototype that supports multiple writing domains (fiction, technical writing, project docs) via configurable "packs" of spec templates. The app stores draft content organized into structural nodes and specs defined by the selected Pack.

## Architecture
- **Frontend-only**: React + TypeScript + Vite. No backend database required.
- **Persistence**: In-memory JSON with localStorage persistence.
- **Styling**: Tailwind CSS with shadcn/ui components, dark/light mode toggle.

## Project Structure
```
client/src/
├── data/
│   ├── types.ts          # All TypeScript types/interfaces
│   ├── packs.ts          # Pack definitions (Fiction, Technical)
│   └── project.ts        # Mock project data for both packs
├── lib/
│   ├── store.ts          # State management with localStorage
│   ├── utils.ts          # Utility functions
│   └── queryClient.ts    # TanStack Query client
├── components/
│   ├── TopBar.tsx         # Header with project name, pack selector, actions
│   ├── Dashboard.tsx      # Dashboard view with stats and quick links
│   ├── StructureTree.tsx  # Left panel - node tree with search & keyboard nav
│   ├── DraftPane.tsx      # Middle panel - text editor with autosave
│   ├── SpecsRulesPane.tsx # Right panel - specs & rules tabs
│   ├── SpecItemDrawer.tsx # Spec detail drawer with dynamic fields
│   ├── RunChecksModal.tsx # Run checks results modal
│   └── ThemeProvider.tsx  # Dark mode toggle
├── App.tsx               # Main app with review/dashboard modes
└── index.css             # Theme tokens
```

## Key Features
- **Pack switching**: Switch between Fiction Pack and Technical Spec Pack
- **Review Structure mode**: 3-column layout (tree, draft, specs/rules)
- **Dashboard**: Stats, draft status, recent nodes
- **Keyboard shortcuts**: j/k for navigation in structure tree
- **Autosave**: Draft text saves to localStorage after 500ms debounce
- **URL hash routing**: Deep link to nodes via #node-123
- **Run Checks**: textIncludes, textExcludes, regex rule checking
- **Spec Item Drawer**: Dynamic fields based on pack specType schema

## How to Add a New Pack
Edit `client/src/data/packs.ts` and add a new Pack object to the `packs` array. Define:
- `specTypes`: Array of spec template definitions with field schemas
- `structureSchema`: Node types and hierarchy
- `defaultRules`: Global rules with optional checks

Then add corresponding mock data in `client/src/data/project.ts`.

## Running
```
npm install
npm run dev
```

## Recent Changes
- Initial build: All components, data layer, state management, localStorage persistence

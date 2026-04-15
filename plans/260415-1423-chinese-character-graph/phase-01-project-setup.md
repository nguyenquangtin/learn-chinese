---
phase: 1
title: "Project Setup"
status: complete
priority: P1
effort: 1h
---

# Phase 01 — Project Setup

## Context Links
- [Plan Overview](plan.md)
- [Vite docs](https://vite.dev/guide/)
- [Cytoscape.js](https://js.cytoscape.org/)

## Overview
Initialize Vite + TypeScript project, install Cytoscape.js, create basic HTML shell with graph container and detail panel layout.

## Key Insights
- Vanilla TS template keeps bundle small, no framework overhead for a personal tool
- Vite provides fast HMR and zero-config TS support

## Requirements

### Functional
- Vite dev server runs with `npm run dev`
- TypeScript compiles without errors
- HTML has graph container (full viewport) and collapsible detail panel (right sidebar)

### Non-functional
- Build output under 600KB (excluding data JSON)
- Dev server starts in <2s

## Architecture
```
learn-chinese/
  package.json
  tsconfig.json
  vite.config.ts
  index.html
  src/
    main.ts       — entry, placeholder "Hello" to verify setup
    types.ts      — Character, Radical, Edge type definitions
    style.css     — layout: graph container + detail panel grid
  data/           — empty dir, populated in Phase 2
  scripts/        — empty dir, populated in Phase 2
```

## Related Code Files
- **Create**: package.json, tsconfig.json, vite.config.ts, index.html
- **Create**: src/main.ts, src/types.ts, src/style.css

## Implementation Steps

1. Run `npm create vite@latest . -- --template vanilla-ts` in project root
2. Install dependencies: `npm i cytoscape` and `npm i -D @types/cytoscape`
3. Clean generated boilerplate (remove counter.ts, typescript.svg, etc.)
4. Define TypeScript interfaces in `src/types.ts`:
   ```ts
   export interface CharacterData {
     char: string;
     pinyin: string;
     han_viet: string;
     meaning_en: string;
     meaning_vi: string;
     hsk_level: number;
     frequency_rank: number;
     radical: { char: string; meaning: string };
     components: { char: string; type: string }[];
     decomposition: string;
     related: { char: string; relationship: string }[];
   }
   ```
5. Set up `index.html` with two-column layout:
   - Left: `<div id="graph-container">` (flex-grow)
   - Right: `<div id="detail-panel">` (300px sidebar, hidden by default)
   - Top: `<div id="toolbar">` (search + filters)
6. Write base CSS in `src/style.css`:
   - Full viewport, no scroll on body
   - CSS Grid: `grid-template-columns: 1fr auto`
   - Detail panel slide-in animation
7. Verify: `npm run dev` starts, page loads, no TS errors
8. Verify: `npm run build` produces clean output

## Todo List
- [ ] Init Vite project with vanilla-ts template
- [ ] Install cytoscape + types
- [ ] Clean boilerplate files
- [ ] Create types.ts with CharacterData interface
- [ ] Set up HTML layout (graph + panel + toolbar)
- [ ] Write base CSS (grid layout, responsive)
- [ ] Verify dev server and build work

## Success Criteria
- `npm run dev` starts without errors
- `npm run build` completes, output <600KB
- Browser shows empty graph container + hidden detail panel
- TypeScript compiles cleanly

## Risk Assessment
- **Low**: Vite template may change between versions — pin Vite version
- **Low**: Cytoscape types may lag behind — check compatibility

## Next Steps
- Phase 2: Data Preparation (can start once Node tooling is working)

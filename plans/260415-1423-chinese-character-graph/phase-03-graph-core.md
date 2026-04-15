---
phase: 3
title: "Graph Core"
status: complete
priority: P1
effort: 3h
depends_on: [phase-02]
---

# Phase 03 — Graph Core

## Context Links
- [Plan Overview](plan.md)
- [Cytoscape.js docs](https://js.cytoscape.org/)
- [cose-bilkent layout](https://github.com/cytoscape/cytoscape.js-cose-bilkent)

## Overview
Initialize Cytoscape.js graph, load character data as nodes, decomposition relationships as edges. Style nodes to display character + pinyin. Apply hierarchical layout with radicals at center, compounds radiating outward.

## Key Insights
- cose-bilkent layout handles hierarchical graphs well and clusters related nodes naturally
- Node size should scale: radicals larger (more connections), leaf chars smaller
- Canvas rendering (default) is fine for ~400 nodes; WebGL not needed
- Cytoscape compound nodes could group radical families but adds complexity — skip for v1 (YAGNI)

## Requirements

### Functional
- Graph renders all characters from characters.json as nodes
- Each node displays: Chinese character (large), pinyin (small, below)
- Edges connect characters to their components (from decomposition data)
- Edge types visually distinct: component-of (solid), shared-radical (dashed), semantic-group (dotted)
- Layout places radicals centrally, compounds outward
- Graph is pannable and zoomable

### Non-functional
- Initial render <2s for ~400 nodes
- Smooth pan/zoom at 60fps
- No layout jitter after stabilization

## Architecture

### Module: `src/graph.ts`
```ts
// Responsibilities:
// - Initialize Cytoscape instance on #graph-container
// - Load characters.json, transform to Cytoscape elements format
// - Apply layout
// - Export cy instance for other modules

export function initGraph(container: HTMLElement): Promise<cytoscape.Core>
export function loadCharacterData(): Promise<{ nodes: NodeDefinition[], edges: EdgeDefinition[] }>
export function applyLayout(cy: cytoscape.Core, layoutName?: string): void
export function getCy(): cytoscape.Core
```

### Module: `src/graph-styles.ts`
```ts
// Responsibilities:
// - Define node styles (character display, size by type, colors by HSK level)
// - Define edge styles (by relationship type)
// - Export stylesheet array for Cytoscape

export function getStylesheet(): cytoscape.Stylesheet[]
```

### Data → Cytoscape Mapping
```
CharacterData.char        → node.data.id
CharacterData.pinyin      → node.data.pinyin (displayed as label)
CharacterData.hsk_level   → node.data.hskLevel (color mapping)
CharacterData.components  → edges (source: component, target: compound)
CharacterData.related     → edges (by relationship type)
isRadical                 → node.data.isRadical (larger size, center position)
```

### Node Visual Design
```
┌─────────┐
│   学     │  ← character, 24-32px font
│   xué   │  ← pinyin, 10-12px font
└─────────┘
```
- Radicals: larger (50px), bold border, warm color
- HSK 1: green tint
- HSK 2: blue tint
- Non-HSK (component-only): gray, smaller

### Edge Visual Design
- component-of: solid gray line, arrow pointing parent→child
- shared-radical: dashed blue line, no arrow
- semantic-group: dotted green line, no arrow

## Related Code Files
- **Create**: src/graph.ts
- **Create**: src/graph-styles.ts
- **Modify**: src/main.ts (import and init graph)

## Implementation Steps

1. Install cose-bilkent layout plugin: `npm i cytoscape-cose-bilkent`
2. Create `src/graph-styles.ts`:
   - Define base node style: rounded rectangle, white background, character as primary label
   - Use `content: data(char)` for main label
   - Use secondary label (or custom rendering) for pinyin below character
   - Note: Cytoscape doesn't natively support multi-line labels well. Use `text-wrap: wrap` with `label` combining char + newline + pinyin
   - Node width/height based on `data(isRadical)`: radical=50px, compound=38px
   - Node background color mapped from `data(hskLevel)`: {1: '#c8e6c9', 2: '#bbdefb', default: '#e0e0e0'}
   - Border: 2px solid, darker shade of background
   - Edge styles by `data(type)`:
     - component-of: `line-style: solid`, `line-color: #999`, `target-arrow-shape: triangle`
     - shared-radical: `line-style: dashed`, `line-color: #64b5f6`
     - semantic-group: `line-style: dotted`, `line-color: #81c784`
3. Create `src/graph.ts`:
   - `loadCharacterData()`: fetch `data/characters.json`, transform to Cytoscape elements
     - Each character → `{ data: { id: char, char, pinyin, hanViet, meaningEn, hskLevel, isRadical } }`
     - Each component relationship → `{ data: { id: edgeId, source, target, type: 'component-of' } }`
     - Each related relationship → edge with appropriate type
   - `initGraph(container)`:
     - Register cose-bilkent layout: `cytoscape.use(coseBilkent)`
     - Create Cytoscape instance with container, stylesheet, elements
     - Apply cose-bilkent layout with options:
       - `idealEdgeLength: 80`
       - `nodeRepulsion: 8000`
       - `gravity: 0.3`
       - `numIter: 2500`
     - Return cy instance
   - `applyLayout(cy, name)`: re-run layout (for filter changes)
   - Module-level `let cy: cytoscape.Core` with `getCy()` accessor
4. Update `src/main.ts`:
   - Import `initGraph` from graph.ts
   - On DOMContentLoaded: get container element, call `initGraph(container)`
   - Handle errors: show message if data fails to load
5. Copy `data/characters.json` to `public/data/characters.json` (or configure Vite to serve from data/)
   - Simpler: configure Vite `publicDir` or use import with `?url` suffix
   - Best approach: put JSON in `public/data/` so it's served as static asset
6. Test: `npm run dev`, verify graph renders with nodes and edges
7. Tune layout parameters if nodes overlap or graph looks cluttered
8. Add zoom limits: `minZoom: 0.3, maxZoom: 3`

## Todo List
- [ ] Install cytoscape-cose-bilkent
- [ ] Create graph-styles.ts with node/edge stylesheets
- [ ] Create graph.ts with data loading and Cytoscape init
- [ ] Transform character JSON to Cytoscape elements format
- [ ] Configure cose-bilkent layout with tuned parameters
- [ ] Wire up in main.ts
- [ ] Place data JSON in public/ for static serving
- [ ] Test render with full dataset, tune layout
- [ ] Set zoom limits

## Success Criteria
- Graph renders ~350 nodes with visible characters and pinyin
- Radicals are visually larger and more central
- Edges are visible with distinct styles per type
- Pan and zoom work smoothly
- No console errors, renders in <2s

## Risk Assessment
- **Medium**: cose-bilkent layout may not cluster well with this data shape — mitigation: try concentric layout as fallback (radicals in center ring, HSK1 next, HSK2 outer)
- **Medium**: Multi-line node labels (char + pinyin) tricky in Cytoscape — mitigation: combine with newline + `text-wrap: wrap`, or use `text-background-opacity` to overlay
- **Low**: 400 nodes may feel cluttered — mitigation: start with radicals-only view, expand on interaction

## Next Steps
- Phase 4: Click interactions and detail panel
- Phase 5: Search and filter (can start in parallel with Phase 4)

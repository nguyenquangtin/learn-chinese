---
phase: 4
title: "Interaction & Detail Panel"
status: complete
priority: P2
effort: 2h
depends_on: [phase-03]
---

# Phase 04 — Interaction & Detail Panel

## Context Links
- [Plan Overview](plan.md)
- [Cytoscape events](https://js.cytoscape.org/#events)

## Overview
Click a node to show a detail panel with full character information. Hover effects for visual feedback. Navigation between related characters via the panel.

## Key Insights
- Detail panel is a simple HTML sidebar — no framework needed, just DOM manipulation
- Cytoscape tap event on nodes triggers panel update
- Related characters in panel should be clickable links that focus the graph on that node

## Requirements

### Functional
- Click node → detail panel slides in from right showing:
  - Character (large, 48px)
  - Pinyin with tone marks
  - Hán-Việt reading
  - English meaning
  - Vietnamese meaning
  - HSK level badge
  - Components list (clickable)
  - Related characters list (clickable, grouped by relationship type)
- Click related character → graph centers on that node, panel updates
- Click empty graph area → panel hides
- Hover node → subtle highlight (scale up, brighter border)
- "Reset view" button → fit all nodes in viewport

### Non-functional
- Panel animation: 200ms slide-in/out
- Panel does not overlap graph (graph resizes)

## Architecture

### Module: `src/detail-panel.ts`
```ts
export function initDetailPanel(cy: cytoscape.Core): void
export function showCharacterDetail(charData: CharacterData): void
export function hideDetailPanel(): void
export function navigateToCharacter(char: string): void
```

### Interaction Flow
```
User clicks node
  → cy.on('tap', 'node', handler)
  → extract node.data()
  → showCharacterDetail(data)
  → panel slides in, graph container shrinks

User clicks related char in panel
  → navigateToCharacter(char)
  → cy.getElementById(char).select()
  → cy.animate({ center: { eles: node }, zoom: 1.5 })
  → showCharacterDetail(newNode.data())

User clicks background
  → cy.on('tap', handler) (not on node)
  → hideDetailPanel()
```

## Related Code Files
- **Create**: src/detail-panel.ts
- **Modify**: src/main.ts (init detail panel)
- **Modify**: src/style.css (panel styles, transitions)
- **Modify**: index.html (panel HTML structure)

## Implementation Steps

1. Add detail panel HTML structure in `index.html`:
   ```html
   <div id="detail-panel" class="hidden">
     <button id="panel-close" aria-label="Close">&times;</button>
     <div id="panel-char" class="panel-character"></div>
     <div id="panel-pinyin" class="panel-pinyin"></div>
     <div id="panel-hanviet" class="panel-field"></div>
     <div id="panel-meaning-en" class="panel-field"></div>
     <div id="panel-meaning-vi" class="panel-field"></div>
     <div id="panel-hsk" class="panel-badge"></div>
     <div id="panel-components" class="panel-section"></div>
     <div id="panel-related" class="panel-section"></div>
   </div>
   ```
2. Add CSS for panel:
   - Fixed position right, full height, 300px width
   - `transform: translateX(100%)` when hidden, `translateX(0)` when visible
   - `transition: transform 200ms ease`
   - `#graph-container` adjusts via CSS: `margin-right: 0` → `margin-right: 300px`
3. Create `src/detail-panel.ts`:
   - `initDetailPanel(cy)`:
     - `cy.on('tap', 'node', (e) => showCharacterDetail(e.target.data()))`
     - `cy.on('tap', (e) => { if (e.target === cy) hideDetailPanel() })`
     - Close button click → hideDetailPanel()
   - `showCharacterDetail(data)`:
     - Populate each panel element with data fields
     - Components: render as clickable spans with `navigateToCharacter` onclick
     - Related: group by relationship type, render as clickable list
     - Remove `hidden` class from panel
   - `hideDetailPanel()`: add `hidden` class
   - `navigateToCharacter(char)`:
     - `const node = cy.getElementById(char)`
     - If not found, return (char not in dataset)
     - `cy.animate({ center: { eles: node }, zoom: 1.5 }, { duration: 300 })`
     - `showCharacterDetail(node.data())`
4. Add hover effects in graph-styles.ts:
   - `:active` state: `border-width: 3`, slight scale via `width` and `height` increase
   - Or use cy events: `cy.on('mouseover', 'node', ...)` to add/remove class
5. Add "Reset View" button in toolbar:
   - `cy.fit(undefined, 30)` with 30px padding
6. Wire up in `main.ts`: `initDetailPanel(getCy())`

## Todo List
- [ ] Add detail panel HTML structure
- [ ] Style panel with slide-in animation
- [ ] Implement showCharacterDetail() with all fields
- [ ] Implement click-to-navigate for components and related chars
- [ ] Implement hide on background click and close button
- [ ] Add node hover effects
- [ ] Add Reset View button
- [ ] Test with various characters (radical, compound, missing fields)

## Success Criteria
- Clicking a node shows panel with correct data for that character
- Clicking a related character navigates graph and updates panel
- Panel hides on background click or close button
- Hover provides visual feedback
- Reset view fits all nodes

## Risk Assessment
- **Low**: Panel may cover content on small screens — mitigation: make panel overlay instead of push on viewport <768px
- **Low**: Characters missing some fields — mitigation: hide empty sections gracefully

## Next Steps
- Can run in parallel with Phase 5 (Search & Filter)

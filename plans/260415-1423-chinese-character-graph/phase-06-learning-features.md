---
phase: 6
title: "Learning Features"
status: complete
priority: P3
effort: 1h
depends_on: [phase-03]
---

# Phase 06 — Learning Features

## Context Links
- [Plan Overview](plan.md)

## Overview
Track learning progress with localStorage. Mark characters as "learned" via the detail panel. Visual distinction between learned and unlearned nodes. Simple progress stats.

## Key Insights
- localStorage is sufficient — no sync needed for personal tool
- Keep it dead simple: a Set of learned character IDs in localStorage
- Visual distinction via Cytoscape classes, not data changes
- Progress display: "42/350 characters learned" is enough for v1

## Requirements

### Functional
- "Mark as learned" toggle button in detail panel
- Learned characters get `.learned` class on node (visual distinction)
- Progress counter in toolbar: "X / Y learned"
- Persist learned set across sessions (localStorage)
- "Clear progress" button (with confirmation)

### Non-functional
- localStorage read/write <5ms
- State survives browser refresh

## Architecture

### Module: `src/storage.ts`
```ts
const STORAGE_KEY = 'learn-chinese-progress';

export function getLearnedChars(): Set<string>
export function setCharLearned(char: string, learned: boolean): void
export function clearProgress(): void
```

### Module: `src/progress.ts`
```ts
export function initProgress(cy: cytoscape.Core): void
export function toggleLearned(char: string): void
export function updateProgressDisplay(): void
export function applyLearnedStyles(cy: cytoscape.Core): void
```

### Learned Node Style (in graph-styles.ts)
```ts
{ selector: '.learned', style: {
  'border-color': '#4caf50',
  'border-width': 3,
  'background-color': '#e8f5e9'
}}
```

## Related Code Files
- **Create**: src/storage.ts
- **Create**: src/progress.ts
- **Modify**: src/graph-styles.ts (add .learned class style)
- **Modify**: src/detail-panel.ts (add "Mark as learned" button)
- **Modify**: index.html (add progress counter in toolbar)

## Implementation Steps

1. Create `src/storage.ts`:
   - `getLearnedChars()`: parse localStorage JSON → `Set<string>`, handle missing/corrupt gracefully
   - `setCharLearned(char, learned)`: update Set, serialize to localStorage
   - `clearProgress()`: remove key from localStorage
2. Create `src/progress.ts`:
   - `initProgress(cy)`:
     - Load learned set from storage
     - Apply `.learned` class to all learned nodes
     - Update progress counter display
   - `toggleLearned(char)`:
     - Flip learned state in storage
     - Toggle `.learned` class on node
     - Update progress counter
   - `updateProgressDisplay()`:
     - Count learned vs total, update `#progress-counter` text
3. Add `.learned` style in graph-styles.ts (green border, light green bg)
4. Modify detail panel:
   - Add button: `<button id="btn-learned">Mark as learned</button>`
   - On show: update button text based on current learned state
   - On click: call `toggleLearned(currentChar)`
5. Add progress counter in toolbar: `<span id="progress-counter">0 / 350</span>`
6. Add "Clear progress" button (small, in toolbar or settings area):
   - `if (confirm('Clear all progress?')) { clearProgress(); ... }`
7. Wire up in main.ts: `initProgress(getCy())`

## Todo List
- [ ] Create storage.ts with localStorage wrapper
- [ ] Create progress.ts with learned state management
- [ ] Add .learned node style in graph-styles.ts
- [ ] Add "Mark as learned" button in detail panel
- [ ] Add progress counter in toolbar
- [ ] Add "Clear progress" button with confirmation
- [ ] Test persistence across refresh
- [ ] Test learned visual distinction

## Success Criteria
- Click "Mark as learned" → node turns green-bordered
- Refresh page → learned state persists, nodes still styled
- Progress counter shows correct X/Y count
- Clear progress resets everything
- Handles localStorage unavailable gracefully (try/catch)

## Risk Assessment
- **Low**: localStorage quota — not a concern for a Set of ~350 strings
- **Low**: Corrupt localStorage data — mitigation: try/catch parse, reset on error

## Security Considerations
- No sensitive data in localStorage (just character IDs)

## Next Steps
- Future enhancement: spaced repetition quiz mode
- Future enhancement: export/import progress JSON
- Future enhancement: character stroke animation (SVG from makemeahanzi)

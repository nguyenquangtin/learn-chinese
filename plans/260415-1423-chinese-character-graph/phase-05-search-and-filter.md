---
phase: 5
title: "Search & Filter"
status: complete
priority: P2
effort: 2h
depends_on: [phase-03]
---

# Phase 05 — Search & Filter

## Context Links
- [Plan Overview](plan.md)
- [Cytoscape collection filtering](https://js.cytoscape.org/#collection/filtering)

## Overview
Search bar to find characters by char/pinyin/Vietnamese/English. HSK level filter buttons. Radical filter to show only characters containing a selected radical. Non-matching nodes dim; matching nodes highlight.

## Key Insights
- Cytoscape class toggling is efficient for showing/hiding nodes
- Search should be instant (client-side, ~350 items) — no debounce needed beyond 100ms for UX
- Filter by adding/removing a "dimmed" class rather than hiding nodes (preserves layout)

## Requirements

### Functional
- Search bar accepts text, matches against: char, pinyin (with/without tones), han_viet, meaning_en, meaning_vi
- Results: matching nodes highlighted, non-matching dimmed (low opacity)
- Clear search → restore all nodes
- HSK filter: buttons for "All", "HSK 1", "HSK 2", "Radicals" — toggle to show/hide
- Radical filter: dropdown or clickable list of radicals; selecting one highlights that radical + all its child characters
- Filters combine: HSK filter AND search text AND radical filter

### Non-functional
- Search updates in <100ms
- Filter state reflected in URL hash (optional, nice-to-have)

## Architecture

### Module: `src/search.ts`
```ts
export function initSearch(cy: cytoscape.Core): void
// Handles search input, applies highlight/dim classes to nodes
```

### Module: `src/filters.ts`
```ts
export function initFilters(cy: cytoscape.Core): void
// Handles HSK level toggles and radical filter
```

### Filter Logic
```
activeFilters = { search: string, hskLevels: Set<number>, radical: string | null }

applyFilters():
  for each node:
    matchesSearch = search is empty OR node matches search text
    matchesHsk = hskLevels is empty OR node.hskLevel in hskLevels
    matchesRadical = radical is null OR node.radical.char === radical OR node.id === radical
    
    if matchesSearch AND matchesHsk AND matchesRadical:
      node.removeClass('dimmed')
    else:
      node.addClass('dimmed')
```

### Dimmed Style (in graph-styles.ts)
```ts
{ selector: '.dimmed', style: { opacity: 0.15, 'pointer-events': 'none' } }
```

## Related Code Files
- **Create**: src/search.ts
- **Create**: src/filters.ts
- **Modify**: src/graph-styles.ts (add .dimmed, .highlighted classes)
- **Modify**: src/main.ts (init search and filters)
- **Modify**: index.html (search input, filter buttons in toolbar)

## Implementation Steps

1. Add toolbar HTML in `index.html`:
   ```html
   <div id="toolbar">
     <input id="search-input" type="text" placeholder="Search: 学, xué, học, study...">
     <div id="hsk-filters">
       <button class="hsk-btn active" data-level="all">All</button>
       <button class="hsk-btn" data-level="1">HSK 1</button>
       <button class="hsk-btn" data-level="2">HSK 2</button>
       <button class="hsk-btn" data-level="radical">Radicals</button>
     </div>
     <select id="radical-filter">
       <option value="">All radicals</option>
       <!-- populated dynamically -->
     </select>
   </div>
   ```
2. Style toolbar: fixed top bar, flex row, clean minimal design
3. Add `.dimmed` and `.highlighted` styles in graph-styles.ts:
   - `.dimmed`: opacity 0.15, events none
   - `.highlighted`: border 3px yellow, z-index higher
4. Create `src/search.ts`:
   - `initSearch(cy)`:
     - Get search input element
     - Add `input` event listener with 100ms debounce
     - On input: call `applyFilters()` (shared with filters.ts)
   - Search matching logic:
     - Normalize input: lowercase, remove tone marks for pinyin comparison
     - Match against: `data.char`, `data.pinyin` (tone-stripped), `data.hanViet`, `data.meaningEn`, `data.meaningVi`
     - Partial match (includes) is fine for search
5. Create `src/filters.ts`:
   - `initFilters(cy)`:
     - HSK buttons: click toggles active state, updates filter set
     - Radical dropdown: populate from radicals in data, onChange updates filter
     - Both call shared `applyFilters()`
   - `applyFilters()`: exported function that reads all filter state, iterates nodes, toggles `.dimmed`
   - Tone stripping utility: remove diacritics from pinyin for flexible matching
     - `"xué".normalize('NFD').replace(/[\u0300-\u036f]/g, '')` → "xue"
6. Wire up in `main.ts`
7. Test combinations: search + HSK filter, search + radical, all three

## Todo List
- [ ] Add toolbar HTML (search input, HSK buttons, radical dropdown)
- [ ] Style toolbar
- [ ] Add .dimmed and .highlighted Cytoscape styles
- [ ] Implement search with tone-insensitive pinyin matching
- [ ] Implement HSK level filter buttons
- [ ] Implement radical filter dropdown
- [ ] Implement combined filter logic (AND)
- [ ] Test filter combinations

## Success Criteria
- Typing "xue" highlights 学 and related characters
- Typing "học" highlights Hán-Việt matches
- HSK 1 button shows only HSK 1 characters (dims rest)
- Selecting radical "人" highlights 人 + all characters containing it
- Clearing all filters restores full graph
- Filters combine correctly

## Risk Assessment
- **Low**: Tone stripping may miss edge cases — mitigation: test with common pinyin
- **Low**: Radical filter dropdown may be long — mitigation: show only radicals present in dataset (~50)

## Next Steps
- Phase 6: Learning Features

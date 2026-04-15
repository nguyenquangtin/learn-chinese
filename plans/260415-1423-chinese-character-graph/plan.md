---
title: "Chinese Character Graph Learning Tool"
description: "Interactive graph-based web app for learning Chinese characters with pinyin, Hán-Việt, and English meanings"
status: complete
priority: P1
effort: 12h
branch: main
tags: [chinese, learning, graph, cytoscape, typescript, vite]
created: 2026-04-15
completed: 2026-04-15
---

# Chinese Character Graph Learning Tool

## Summary
Web app for a Vietnamese speaker learning Chinese. Interactive graph where nodes are Chinese characters displaying pinyin, Hán-Việt (Vietnamese), and English meanings. Radicals are central nodes; compound characters branch outward.

## Tech Stack
- **Build**: Vite + TypeScript (vanilla, no framework)
- **Graph**: Cytoscape.js (~500KB)
- **Data**: Static JSON (no backend)
- **Storage**: localStorage for learning progress
- **Styling**: Minimal CSS

## Data Sources
- **makemeahanzi**: decomposition, strokes, pinyin, definitions
- **complete-hsk-vocabulary**: HSK level tagging
- **CVDICT / manual**: Hán-Việt readings
- **Unihan**: supplementary radical/frequency data

## Phases

| # | Phase | Est. | Status |
|---|-------|------|--------|
| 1 | [Project Setup](phase-01-project-setup.md) | 1h | complete |
| 2 | [Data Preparation](phase-02-data-preparation.md) | 3h | complete |
| 3 | [Graph Core](phase-03-graph-core.md) | 3h | complete |
| 4 | [Interaction & Detail Panel](phase-04-interaction-and-detail-panel.md) | 2h | complete |
| 5 | [Search & Filter](phase-05-search-and-filter.md) | 2h | complete |
| 6 | [Learning Features](phase-06-learning-features.md) | 1h | complete |

## Key Dependencies
- Phase 2 depends on Phase 1 (need Node/TS tooling)
- Phase 3 depends on Phase 2 (need data files)
- Phases 4-6 depend on Phase 3 (need graph initialized)
- Phases 4, 5, 6 are independent of each other

## Architecture
```
index.html
src/
  main.ts          — entry point, init graph + UI
  types.ts         — shared types
  graph.ts         — Cytoscape init, data loading, layout
  graph-styles.ts  — node/edge visual styles
  detail-panel.ts  — character detail sidebar
  search.ts        — search bar logic
  filters.ts       — HSK/radical filter controls
  progress.ts      — learning state management
  storage.ts       — localStorage wrapper
  style.css        — global styles
data/
  characters.json  — curated ~350 chars
  radicals.json    — top 50 radicals
scripts/
  build-data.ts    — data aggregation script
```

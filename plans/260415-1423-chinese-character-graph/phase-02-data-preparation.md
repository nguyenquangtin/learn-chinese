---
phase: 2
title: "Data Preparation"
status: complete
priority: P1
effort: 3h
depends_on: [phase-01]
---

# Phase 02 — Data Preparation

## Context Links
- [Plan Overview](plan.md)
- [makemeahanzi](https://github.com/skishore/makemeahanzi)
- [complete-hsk-vocabulary](https://github.com/krmanik/HSK-Vocabulary)
- [CVDICT](https://github.com/nickoala/cvdict) — Chinese-Vietnamese dictionary

## Overview
Build a Node.js script that aggregates character data from multiple open-source datasets into two curated JSON files: `characters.json` (~350 chars) and `radicals.json` (top 50 radicals).

## Key Insights
- makemeahanzi's `dictionary.txt` is NDJSON (one JSON object per line), ~9MB
- HSK vocabulary lists give level tagging for prioritization
- Hán-Việt readings are the hardest part — CVDICT may not cover all; manual curation needed for ~50 radicals
- Decomposition field in makemeahanzi uses IDS (Ideographic Description Sequences)
- Keep the script idempotent — re-run anytime to regenerate data

## Requirements

### Functional
- Script downloads/reads source data files
- Outputs `data/characters.json` with ~350 characters (HSK 1-2 + top radicals)
- Outputs `data/radicals.json` with ~50 core radicals
- Each character has: char, pinyin, han_viet, meaning_en, meaning_vi, hsk_level, frequency_rank, radical, components, decomposition, related
- Related characters linked by: shared-radical, semantic-group, phonetic-series

### Non-functional
- Script runs in <30s
- Output JSON is pretty-printed for easy manual editing
- Script logs warnings for characters missing Hán-Việt readings (for manual fix)

## Architecture
```
scripts/
  build-data.ts          — main aggregation script
  sources/
    dictionary.txt       — from makemeahanzi (gitignored, downloaded by script)
    hsk-vocab.json       — from complete-hsk-vocabulary
    han-viet-map.json    — manually curated + CVDICT extract

data/
  characters.json        — output: curated character set
  radicals.json          — output: radical reference
```

### Data Pipeline
```
makemeahanzi dictionary.txt  ──┐
HSK vocabulary JSON           ──┼──▶ build-data.ts ──▶ characters.json
han-viet-map.json (manual)   ──┘                   ──▶ radicals.json
```

### Processing Steps
1. Parse makemeahanzi dictionary.txt → Map<char, RawCharData>
2. Load HSK vocab → tag each char with HSK level
3. Load han-viet-map.json → attach Hán-Việt readings
4. Filter to HSK 1-2 chars + top 50 radicals + their direct components
5. Build edges: component-of, shared-radical, semantic-group
6. Output curated JSON

## Related Code Files
- **Create**: scripts/build-data.ts
- **Create**: scripts/sources/han-viet-map.json (manual seed, ~100 entries)
- **Create**: data/characters.json (generated)
- **Create**: data/radicals.json (generated)
- **Modify**: package.json (add `build:data` script, add tsx as dev dep)

## Implementation Steps

1. Add dev dependencies: `npm i -D tsx`
2. Add package.json script: `"build:data": "tsx scripts/build-data.ts"`
3. Create `scripts/sources/` directory
4. Write download/fetch logic in build-data.ts:
   - Fetch makemeahanzi dictionary.txt from GitHub raw URL
   - Cache locally in `scripts/sources/` (skip if exists)
5. Create `scripts/sources/han-viet-map.json` with manual Hán-Việt mappings:
   - Start with top 50 radicals + HSK 1 characters (~150 entries)
   - Format: `{ "学": "học", "人": "nhân", "大": "đại", ... }`
   - Source from CVDICT GitHub repo as baseline, manually verify
6. Parse makemeahanzi dictionary.txt:
   - Read line by line, JSON.parse each line
   - Extract: character, pinyin, definition, decomposition, radical, etymology
7. Load HSK vocabulary and tag characters with levels
8. Merge datasets:
   - Primary key: character (single Unicode char)
   - Pinyin from makemeahanzi (with tone marks)
   - HSK level from vocabulary list
   - Hán-Việt from han-viet-map.json
   - English meaning from makemeahanzi definition
   - Vietnamese meaning: use Hán-Việt as base, add context where useful
9. Filter character set:
   - Include all HSK 1-2 characters (~300)
   - Include top 50 radicals (Kangxi radicals by frequency)
   - Include any components referenced by included characters
10. Build relationship edges:
    - `component-of`: char A is a component of char B (from decomposition)
    - `shared-radical`: chars sharing same radical
    - `semantic-group`: chars with related meanings (basic grouping by definition keywords)
11. Split output: radicals → radicals.json, all → characters.json
12. Pretty-print JSON with 2-space indent
13. Log stats: total chars, chars missing Hán-Việt, chars per HSK level
14. Log warnings for any character missing critical fields

## Todo List
- [ ] Install tsx, add build:data script
- [ ] Write download/cache logic for makemeahanzi data
- [ ] Create seed han-viet-map.json (~150 entries)
- [ ] Parse makemeahanzi dictionary.txt
- [ ] Load and merge HSK vocabulary levels
- [ ] Merge Hán-Việt readings
- [ ] Filter to target character set (~350 chars)
- [ ] Build relationship edges
- [ ] Output characters.json and radicals.json
- [ ] Verify output completeness, fix missing Hán-Việt entries
- [ ] Add npm script and test end-to-end

## Success Criteria
- `npm run build:data` completes without errors
- characters.json contains 300-400 characters
- radicals.json contains 40-60 radicals
- Every character has: char, pinyin, meaning_en (non-empty)
- >90% of characters have han_viet populated
- Relationship edges exist (at least component-of links)

## Risk Assessment
- **Medium**: Hán-Việt coverage gaps — mitigation: manual seed file, log warnings, iterate
- **Medium**: makemeahanzi raw URL may change — mitigation: pin to specific commit SHA
- **Low**: HSK vocabulary format variations — mitigation: handle both old/new HSK formats
- **Low**: Unicode normalization issues — mitigation: normalize all chars to NFC

## Security Considerations
- Script only fetches from known GitHub repos (no arbitrary URLs)
- No secrets or API keys needed

## Next Steps
- Phase 3: Graph Core (needs characters.json + radicals.json)
- Manual iteration: review generated data, improve han-viet-map.json over time

---
title: Chinese Character Data Structure for Graph-Based Learning Tool
date: 2026-04-15
researcher: AI Research Agent
---

## Character Relationships & Decomposition

**Radicals (部首)**: 214 [Kangxi radicals](https://en.wikipedia.org/wiki/Kangxi_radicals) are standard. **For learner prioritization**: ~50-100 most common radicals sufficient for HSK 1-3. Over 80% of characters are [semantic-phonetic compounds](https://www.hackingchinese.com/the-building-blocks-of-chinese-part-2-basic-characters-components-and-radicals/): one radical for semantic meaning, one for pronunciation.

**Relationship Types**:
- Radical-of (character contains this radical)
- Component-of (smaller unit in decomposition)
- Semantic-group (similar meaning)
- Pronunciation-group (similar sound)
- Stroke-variant (same character, different stroke order)

## Core Character Set Recommendation

**Priority**: Start HSK 1-2 (~300 chars) + top 50 Kangxi radicals for maximum learning leverage.

**Reasoning**: HSK 1-2 covers 80% of everyday conversation; core radicals appear in 90% of these characters.

## Open Datasets Available

**1. makemeahanzi** ([GitHub](https://github.com/skishore/makemeahanzi))
- Free, open-source character decomposition
- Fields: decomposition (IDS), strokes (SVG), etymology, pinyin
- 20K+ characters, well-maintained
- Derived simplifications available

**2. HSK Datasets**
- [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (JSON, HSK 2.0/3.0)
- [chinese-hsk-and-frequency-lists](https://github.com/alyssabedard/chinese-hsk-and-frequency-lists) (CSV)
- [HanziDB](http://hanzidb.org/character-list/hsk) (web interface, includes Jun Da frequency rank)

**3. Unihan Database** ([Unicode UAX #38](https://www.unicode.org/reports/tr38/))
- Official Unicode CJK character properties
- Tools: [unihan-etl](https://unihan-etl.git-pull.com/) converts to JSON/CSV/YAML
- Contains: radical, pinyin, kDefinition, variants, frequency

## Sino-Vietnamese (Hán-Việt) Resources

**Critical for Vietnamese learners**: Sino-Vietnamese vocabulary comprises >50% of Vietnamese lexicon.

**Available Resources**:
- [Han-Nom Institute](http://vny2k.com/hannom/) - 19,981 Sino-Vietnamese character mappings
- [CVDICT](https://github.com/ph0ngp/CVDICT) - Chinese-Vietnamese dictionary repo
- Wikipedia [Sino-Vietnamese vocabulary](https://en.wikipedia.org/wiki/Sino-Vietnamese_vocabulary) article (extensive list)

**Hán-Việt Readings**: Vietnamese pronunciation of Middle Chinese chars (e.g., 学 xué → "học"). Standardized via rime dictionaries; more consistent than modern Mandarin for learners.

## Proposed JSON Schema

```json
{
  "char": "学",
  "codepoint": "U+5B66",
  "pinyin": "xué",
  "han_viet": "học",
  "meaning_en": "to study, learn",
  "meaning_vi": "học tập, học",
  "hsk_level": 2,
  "frequency_rank": 142,
  "radical": {
    "char": "子",
    "meaning": "child"
  },
  "components": [
    { "char": "子", "type": "radical" },
    { "char": "冖", "type": "semantic" }
  ],
  "decomposition": "⿱冖子",
  "etymology": "pictophonetic",
  "strokes": 8,
  "related": [
    { "char": "教", "relationship": "semantic-group" },
    { "char": "覺", "relationship": "pronunciation-group" }
  ]
}
```

## Implementation Strategy

**Phase 1**: Aggregate makemeahanzi + unihan-etl (free tier)
**Phase 2**: Merge HSK levels via complete-hsk-vocabulary repo
**Phase 3**: Add Hán-Việt from Han-Nom institute (manual mapping or scrape)
**Phase 4**: Build graph edges from decomposition + HSK relationships

## Unresolved Questions

1. **Hán-Việt data completeness**: Is Han-Nom's 19,981-character mapping readily downloadable as structured data, or requires manual OCR/parsing from PDF?
2. **Real-time pronunciation variants**: Unihan lists multiple pinyin per char (tone variants). How to handle in learning UX?
3. **Stroke order**: makemeahanzi has SVG; sufficient for visual learning, or need animated stroke playback?

# Graph Visualization Libraries Research Report

## Summary
For a 100-500 node Chinese character relationship graph, **Cytoscape.js** and **Sigma.js** are the top recommendations. Cytoscape excels at ease of use with rich node customization; Sigma.js offers better performance for larger datasets with WebGL rendering.

---

## Detailed Comparison

### 1. **Cytoscape.js** ⭐ RECOMMENDED
**Bundle Size:** ~500KB (unminified)  
**Best For:** Custom node layouts, learning curve priority

**Strengths:**
- Intuitive API, minimal learning curve—ideal for solo projects
- Excellent node customization (display character + pinyin + meaning easily)
- Mature (Oxford Bioinformatics publications 2016, 2023)
- Canvas-based with new WebGL renderer (Jan 2025) for GPU acceleration
- Built-in graph algorithms (useful for relationship analysis)
- Monthly feature releases, weekly patches

**Weaknesses:**
- Canvas renderer hits performance ceiling ~5k nodes/edges (500 nodes well within range)
- WebGL still preview; Canvas is stable default
- Larger than minimal alternatives

**Interaction & Mobile:** Strong click/drag/zoom support; mobile-friendly with touch events

**Verdict:** Best choice if minimizing development effort—excellent for personal learning tool

---

### 2. **Sigma.js** ⭐ RECOMMENDED
**Bundle Size:** ~300KB  
**Best For:** Performance-first, large graphs

**Strengths:**
- WebGL-native (no Canvas fallback)—GPU-accelerated rendering from start
- Designed for thousands of nodes; 500 nodes trivial
- Lightweight, simpler API than Cytoscape
- Community adoption growing (2025 activity)

**Weaknesses:**
- Minimal layout options (force-directed + circular only; Cytoscape has 15+)
- Limited node customization out-of-box; custom rendering requires more code
- Weaker ecosystem; fewer pre-built features
- Less documentation than Cytoscape

**Interaction & Mobile:** Good pan/zoom; mobile support present but less refined than Cytoscape

**Verdict:** Choose if raw performance matters and you're comfortable with more custom coding

---

### 3. **Vis.js Network**
**Status:** ❌ NOT RECOMMENDED
- Unmaintained (no active development)
- Performance issues with large graphs (blocks main thread)
- Struggles beyond 5k nodes
- Inferior to both Cytoscape and Sigma.js

---

### 4. **D3 + d3-force**
**Status:** ⚠️ MODERATE DIFFICULTY
- Steep learning curve (powerful but verbose)
- Excellent customization if you invest time
- `react-force-graph` wrapper helps, but still verbose
- 500 nodes: handle-able, but overkill for personal tool
- Better for data scientists; less ideal for rapid prototyping

---

### 5. **React Flow**
**Status:** ⚠️ WRONG USE CASE
- Designed for flowcharts/DAGs, not relationship graphs
- Overkill complexity for visual graph (optimized for logic flow)
- Node customization abundant but unnecessary overhead
- Better for tool-building than visualization

---

## Recommendation

**Use Cytoscape.js** if:
- Quick development is priority
- Minimal styling effort preferred
- Rich node customization is valued
- Comfortable with Canvas-based rendering

**Use Sigma.js** if:
- You anticipate >2k nodes in future
- Performance is critical
- WebGL/GPU rendering is a must-have
- Willing to write custom node rendering code

---

## Next Steps
1. Clone Cytoscape examples; test node styling with Chinese characters
2. Test panning/zooming UX with 200+ nodes
3. Benchmark actual data to confirm performance choice
4. Verify bundle size impact in final build

---

## Unresolved Questions
- Will you implement radical/semantic grouping visualization?
- Is pinyin rendering performance-critical (affects node density styling)?
- Future scale: will 500 nodes grow to 1000+?

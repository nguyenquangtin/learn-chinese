import cytoscape from 'cytoscape';
import coseBilkent from 'cytoscape-cose-bilkent';
import { getStylesheet } from './graph-styles';
import type { CharacterData } from './types';

cytoscape.use(coseBilkent);

let cy: cytoscape.Core;

export function getCy(): cytoscape.Core {
  return cy;
}

export function getAllCharacterData(): Map<string, CharacterData> {
  return characterDataMap;
}

let characterDataMap = new Map<string, CharacterData>();

export async function loadCharacterData(): Promise<{
  nodes: cytoscape.ElementDefinition[];
  edges: cytoscape.ElementDefinition[];
}> {
  const res = await fetch('/data/characters.json');
  if (!res.ok) throw new Error(`Failed to load character data: ${res.status}`);
  const characters: CharacterData[] = await res.json();

  characterDataMap = new Map(characters.map(c => [c.char, c]));

  const nodes: cytoscape.ElementDefinition[] = characters.map(c => ({
    data: {
      id: c.char,
      label: `${c.char}\n${c.pinyin}`,
      char: c.char,
      pinyin: c.pinyin,
      hanViet: c.han_viet,
      meaningEn: c.meaning_en,
      meaningVi: c.meaning_vi,
      hskLevel: c.hsk_level,
      isRadical: c.is_radical ? 1 : 0,
      radicalChar: c.radical.char,
    },
  }));

  const edges: cytoscape.ElementDefinition[] = [];
  const edgeIds = new Set<string>();

  for (const c of characters) {
    // Component edges
    for (const comp of c.components) {
      if (!characterDataMap.has(comp.char)) continue;
      const edgeId = `${comp.char}->${c.char}`;
      if (edgeIds.has(edgeId)) continue;
      edgeIds.add(edgeId);
      edges.push({
        data: {
          id: edgeId,
          source: comp.char,
          target: c.char,
          type: 'component-of',
        },
      });
    }

    // Related edges
    for (const rel of c.related) {
      if (!characterDataMap.has(rel.char)) continue;
      if (rel.relationship === 'component-of' || rel.relationship === 'used-in') continue;
      const edgeId = rel.char < c.char
        ? `${rel.char}--${c.char}:${rel.relationship}`
        : `${c.char}--${rel.char}:${rel.relationship}`;
      if (edgeIds.has(edgeId)) continue;
      edgeIds.add(edgeId);
      edges.push({
        data: {
          id: edgeId,
          source: c.char,
          target: rel.char,
          type: rel.relationship,
        },
      });
    }
  }

  return { nodes, edges };
}

export async function initGraph(container: HTMLElement): Promise<cytoscape.Core> {
  const { nodes, edges } = await loadCharacterData();

  cy = cytoscape({
    container,
    elements: [...nodes, ...edges],
    style: getStylesheet(),
    minZoom: 0.3,
    maxZoom: 3,
  });

  applyLayout(cy);

  return cy;
}

export function applyLayout(instance?: cytoscape.Core): void {
  const target = instance || cy;
  if (!target) return;

  const layout = target.layout({
    name: 'cose-bilkent',
    // @ts-expect-error cose-bilkent options not in base types
    idealEdgeLength: 80,
    nodeRepulsion: 8000,
    gravity: 0.3,
    numIter: 2500,
    animate: false,
    randomize: true,
    nodeDimensionsIncludeLabels: true,
  });

  layout.run();
}

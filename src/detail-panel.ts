import type cytoscape from 'cytoscape';
import { getAllCharacterData } from './graph';

let cy: cytoscape.Core;
let currentChar = '';

const panelEl = () => document.getElementById('detail-panel')!;
const charEl = () => document.getElementById('panel-char')!;
const pinyinEl = () => document.getElementById('panel-pinyin')!;
const hanvietEl = () => document.getElementById('panel-hanviet')!;
const meaningEnEl = () => document.getElementById('panel-meaning-en')!;
const meaningViEl = () => document.getElementById('panel-meaning-vi')!;
const hskEl = () => document.getElementById('panel-hsk')!;
const componentsEl = () => document.getElementById('panel-components')!;
const relatedEl = () => document.getElementById('panel-related')!;

export function getCurrentChar(): string {
  return currentChar;
}

export function initDetailPanel(cyInstance: cytoscape.Core): void {
  cy = cyInstance;

  cy.on('tap', 'node', (e) => {
    const data = e.target.data();
    showCharacterDetail(data.char);
  });

  cy.on('tap', (e) => {
    if (e.target === cy) hideDetailPanel();
  });

  document.getElementById('panel-close')?.addEventListener('click', hideDetailPanel);
}

export function showCharacterDetail(char: string): void {
  const charData = getAllCharacterData().get(char);
  if (!charData) return;

  currentChar = char;

  charEl().textContent = charData.char;
  pinyinEl().textContent = charData.pinyin;
  hanvietEl().textContent = charData.han_viet ? `Hán-Việt: ${charData.han_viet}` : '';
  meaningEnEl().textContent = charData.meaning_en;
  meaningViEl().textContent = charData.meaning_vi && charData.meaning_vi !== charData.han_viet
    ? `VN: ${charData.meaning_vi}`
    : '';

  // HSK badge
  if (charData.hsk_level > 0) {
    hskEl().textContent = `HSK ${charData.hsk_level}`;
    hskEl().style.display = 'inline-block';
    hskEl().style.backgroundColor = charData.hsk_level === 1 ? '#c8e6c9' : '#bbdefb';
    hskEl().style.color = '#333';
  } else if (charData.is_radical) {
    hskEl().textContent = 'Radical';
    hskEl().style.display = 'inline-block';
    hskEl().style.backgroundColor = '#fff3e0';
    hskEl().style.color = '#333';
  } else {
    hskEl().style.display = 'none';
  }

  // Components
  const comps = charData.components.filter(c => getAllCharacterData().has(c.char));
  componentsEl().replaceChildren();
  if (comps.length > 0) {
    componentsEl().appendChild(createHeading('Components'));
    for (const c of comps) {
      componentsEl().appendChild(createCharLink(c.char));
    }
    componentsEl().style.display = 'block';
  } else {
    componentsEl().style.display = 'none';
  }

  // Related characters grouped by relationship
  const related = charData.related.filter(r => getAllCharacterData().has(r.char));
  relatedEl().replaceChildren();
  if (related.length > 0) {
    const groups = new Map<string, typeof related>();
    for (const r of related) {
      if (!groups.has(r.relationship)) groups.set(r.relationship, []);
      groups.get(r.relationship)!.push(r);
    }

    for (const [rel, chars] of groups) {
      relatedEl().appendChild(createHeading(rel.replace(/-/g, ' ')));
      for (const r of chars.slice(0, 12)) {
        relatedEl().appendChild(createCharLink(r.char));
      }
    }
    relatedEl().style.display = 'block';
  } else {
    relatedEl().style.display = 'none';
  }

  // Notify listeners (progress module updates learned button)
  window.dispatchEvent(new CustomEvent('char-selected', { detail: char }));

  // Show panel
  panelEl().classList.remove('hidden');

  // Select node in graph
  cy.nodes().unselect();
  const node = cy.getElementById(char);
  if (node.length) node.select();
}

export function hideDetailPanel(): void {
  panelEl().classList.add('hidden');
  currentChar = '';
  cy.nodes().unselect();
}

function createHeading(text: string): HTMLElement {
  const h = document.createElement('h4');
  h.textContent = text;
  return h;
}

function createCharLink(char: string): HTMLElement {
  const span = document.createElement('span');
  span.className = 'char-link';
  span.dataset.char = char;
  const cd = getAllCharacterData().get(char);
  span.textContent = cd ? `${char} ${cd.pinyin}` : char;
  span.addEventListener('click', () => navigateToCharacter(char));
  return span;
}

export function navigateToCharacter(char: string): void {
  const node = cy.getElementById(char);
  if (!node.length) return;

  cy.animate({
    center: { eles: node },
    zoom: 1.5,
  }, { duration: 300 });

  showCharacterDetail(char);
}

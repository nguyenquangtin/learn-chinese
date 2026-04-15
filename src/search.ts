import type cytoscape from 'cytoscape';
import { applyAllFilters } from './filters';

let searchText = '';

export function getSearchText(): string {
  return searchText;
}

function stripTones(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function matchesSearch(node: cytoscape.NodeSingular, text: string): boolean {
  if (!text) return true;
  const normalized = stripTones(text);
  const data = node.data();
  return (
    data.char?.includes(text) ||
    stripTones(data.pinyin || '').includes(normalized) ||
    stripTones(data.hanViet || '').includes(normalized) ||
    (data.meaningEn || '').toLowerCase().includes(normalized) ||
    (data.meaningVi || '').toLowerCase().includes(normalized)
  );
}

export function initSearch(cy: cytoscape.Core): void {
  const input = document.getElementById('search-input') as HTMLInputElement;
  if (!input) return;

  let debounceTimer: ReturnType<typeof setTimeout>;

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      searchText = input.value.trim();
      applyAllFilters(cy);
    }, 100);
  });
}

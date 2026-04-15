import type cytoscape from 'cytoscape';
import { getSearchText, matchesSearch } from './search';
import { getAllCharacterData } from './graph';

let activeHskLevels = new Set<string>(['all']);
let activeRadical = '';

export function initFilters(cy: cytoscape.Core): void {
  // HSK filter buttons
  const hskButtons = document.querySelectorAll('.hsk-btn');
  hskButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const level = (btn as HTMLElement).dataset.level || 'all';

      if (level === 'all') {
        activeHskLevels = new Set(['all']);
      } else {
        activeHskLevels.delete('all');
        if (activeHskLevels.has(level)) {
          activeHskLevels.delete(level);
        } else {
          activeHskLevels.add(level);
        }
        if (activeHskLevels.size === 0) activeHskLevels.add('all');
      }

      // Update button states
      hskButtons.forEach(b => {
        const l = (b as HTMLElement).dataset.level || 'all';
        b.classList.toggle('active', activeHskLevels.has(l));
      });

      applyAllFilters(cy);
    });
  });

  // Radical filter dropdown
  const radicalSelect = document.getElementById('radical-filter') as HTMLSelectElement;
  if (radicalSelect) {
    // Populate with radicals from data
    const charData = getAllCharacterData();
    const radicals = [...charData.values()]
      .filter(c => c.is_radical)
      .sort((a, b) => a.char.localeCompare(b.char));

    for (const rad of radicals) {
      const opt = document.createElement('option');
      opt.value = rad.char;
      opt.textContent = `${rad.char} ${rad.pinyin} — ${rad.han_viet || rad.meaning_en}`;
      radicalSelect.appendChild(opt);
    }

    radicalSelect.addEventListener('change', () => {
      activeRadical = radicalSelect.value;
      applyAllFilters(cy);
    });
  }
}

function matchesHsk(node: cytoscape.NodeSingular): boolean {
  if (activeHskLevels.has('all')) return true;
  const data = node.data();
  if (activeHskLevels.has('radical') && data.isRadical === 1) return true;
  if (activeHskLevels.has(String(data.hskLevel))) return true;
  return false;
}

function matchesRadical(node: cytoscape.NodeSingular): boolean {
  if (!activeRadical) return true;
  const data = node.data();
  return data.id === activeRadical || data.radicalChar === activeRadical;
}

export function applyAllFilters(cy: cytoscape.Core): void {
  const search = getSearchText();

  cy.nodes().forEach(node => {
    const match = matchesSearch(node, search) && matchesHsk(node) && matchesRadical(node);
    if (match) {
      node.removeClass('dimmed');
    } else {
      node.addClass('dimmed');
    }
  });

  // Dim edges where either endpoint is dimmed
  cy.edges().forEach(edge => {
    if (edge.source().hasClass('dimmed') || edge.target().hasClass('dimmed')) {
      edge.addClass('dimmed');
    } else {
      edge.removeClass('dimmed');
    }
  });
}

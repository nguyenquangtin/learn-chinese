import type cytoscape from 'cytoscape';
import { getLearnedChars, setCharLearned, clearProgress } from './storage';

let cy: cytoscape.Core;
let totalChars = 0;
let selectedChar = '';

export function initProgress(cyInstance: cytoscape.Core): void {
  cy = cyInstance;
  totalChars = cy.nodes().length;

  // Apply learned styles from storage
  applyLearnedStyles();
  updateProgressDisplay();

  // Listen for character selection from detail panel
  window.addEventListener('char-selected', ((e: CustomEvent<string>) => {
    selectedChar = e.detail;
    updateLearnedButton(selectedChar);
  }) as EventListener);

  // "Mark as learned" button in detail panel
  const learnedBtn = document.getElementById('btn-learned');
  learnedBtn?.addEventListener('click', () => {
    if (!selectedChar) return;
    toggleLearned(selectedChar);
  });

  // "Clear progress" — double-click progress counter
  const counter = document.getElementById('progress-counter');
  counter?.addEventListener('dblclick', () => {
    if (confirm('Clear all learning progress?')) {
      clearProgress();
      cy.nodes().removeClass('learned');
      updateProgressDisplay();
      updateLearnedButton('');
    }
  });
}

export function toggleLearned(char: string): void {
  const learned = getLearnedChars();
  const isLearned = learned.has(char);
  setCharLearned(char, !isLearned);

  const node = cy.getElementById(char);
  if (node.length) {
    if (isLearned) {
      node.removeClass('learned');
    } else {
      node.addClass('learned');
    }
  }

  updateProgressDisplay();
  updateLearnedButton(char);
}

export function updateLearnedButton(char: string): void {
  const btn = document.getElementById('btn-learned');
  if (!btn) return;
  if (!char) {
    btn.textContent = 'Mark as learned';
    btn.classList.remove('learned');
    return;
  }
  const learned = getLearnedChars();
  if (learned.has(char)) {
    btn.textContent = 'Learned ✓';
    btn.classList.add('learned');
  } else {
    btn.textContent = 'Mark as learned';
    btn.classList.remove('learned');
  }
}

export function updateProgressDisplay(): void {
  const counter = document.getElementById('progress-counter');
  if (!counter) return;
  const learnedCount = getLearnedChars().size;
  counter.textContent = `${learnedCount} / ${totalChars}`;
  counter.title = 'Double-click to clear progress';
}

function applyLearnedStyles(): void {
  const learned = getLearnedChars();
  for (const char of learned) {
    const node = cy.getElementById(char);
    if (node.length) node.addClass('learned');
  }
}

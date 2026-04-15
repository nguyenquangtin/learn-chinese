import './style.css';
import { initGraph, getCy } from './graph';
import { initDetailPanel } from './detail-panel';
import { initSearch } from './search';
import { initFilters } from './filters';
import { initProgress } from './progress';

document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('graph-container');
  if (!container) {
    console.error('Graph container not found');
    return;
  }

  try {
    const cy = await initGraph(container);

    initDetailPanel(cy);
    initSearch(cy);
    initFilters(cy);
    initProgress(cy);

    // Reset view button
    document.getElementById('btn-reset-view')?.addEventListener('click', () => {
      getCy().fit(undefined, 30);
    });

    console.log('Learn Chinese app initialized');
  } catch (err) {
    console.error('Failed to initialize:', err);
    container.innerHTML = `<p style="padding:20px;color:red;">Failed to load. Check console.</p>`;
  }
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getStylesheet(): any[] {
  return [
    {
      selector: 'node',
      style: {
        'label': 'data(label)',
        'text-wrap': 'wrap',
        'text-valign': 'center',
        'text-halign': 'center',
        'font-size': 10,
        'width': 38,
        'height': 38,
        'background-color': '#e0e0e0',
        'border-width': 2,
        'border-color': '#bdbdbd',
        'shape': 'round-rectangle',
        'color': '#333',
      },
    },
    {
      selector: 'node[isRadical = 1]',
      style: {
        'width': 52,
        'height': 52,
        'font-size': 12,
        'border-width': 3,
        'background-color': '#fff3e0',
        'border-color': '#ff9800',
        'font-weight': 'bold',
      },
    },
    {
      selector: 'node[hskLevel = 1]',
      style: {
        'background-color': '#c8e6c9',
        'border-color': '#66bb6a',
      },
    },
    {
      selector: 'node[hskLevel = 2]',
      style: {
        'background-color': '#bbdefb',
        'border-color': '#42a5f5',
      },
    },
    {
      selector: 'edge[type = "component-of"]',
      style: {
        'line-color': '#999',
        'target-arrow-color': '#999',
        'target-arrow-shape': 'triangle',
        'arrow-scale': 0.8,
        'width': 1.5,
        'curve-style': 'bezier',
        'opacity': 0.6,
      },
    },
    {
      selector: 'edge[type = "used-in"]',
      style: {
        'line-color': '#bbb',
        'target-arrow-color': '#bbb',
        'target-arrow-shape': 'triangle',
        'arrow-scale': 0.6,
        'width': 1,
        'curve-style': 'bezier',
        'opacity': 0.4,
      },
    },
    {
      selector: 'edge[type = "shared-radical"]',
      style: {
        'line-color': '#64b5f6',
        'line-style': 'dashed',
        'width': 1,
        'curve-style': 'bezier',
        'opacity': 0.3,
      },
    },
    {
      selector: 'edge[type = "semantic-group"]',
      style: {
        'line-color': '#81c784',
        'line-style': 'dotted',
        'width': 1,
        'curve-style': 'bezier',
        'opacity': 0.3,
      },
    },
    {
      selector: '.dimmed',
      style: {
        'opacity': 0.12,
        'events': 'no',
      },
    },
    {
      selector: '.highlighted',
      style: {
        'border-width': 4,
        'border-color': '#ffc107',
        'z-index': 10,
      },
    },
    {
      selector: '.learned',
      style: {
        'border-color': '#4caf50',
        'border-width': 3,
        'background-color': '#e8f5e9',
      },
    },
    {
      selector: 'node:selected',
      style: {
        'border-width': 4,
        'border-color': '#1976d2',
      },
    },
  ];
}

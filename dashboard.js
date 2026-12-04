const filter = document.querySelector('#filter');
const items = document.querySelector('#items');
const status = document.querySelector('#roadmap-status');

async function readSnapshot(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Snapshot unavailable');
  return response.json();
}

function renderRoadmap(entries) {
  const visible = entries.filter(entry => !filter.value || entry.status === filter.value);
  items.replaceChildren(...visible.map(entry => {
    const row = document.createElement('li');
    const label = document.createElement('small');
    const title = document.createElement('h3');
    const summary = document.createElement('p');
    label.textContent = entry.status;
    title.textContent = entry.title;
    summary.textContent = entry.summary;
    row.append(label, title, summary);
    return row;
  }));
  status.textContent = visible.length === 1 ? '1 item' : `${visible.length} items`;
}

readSnapshot('state.json').then(state => {
  document.querySelector('#summary').textContent = state.summary;
  const rows = [
    ['Release', state.release],
    ['Access', state.access],
    ['Final approval', state.governance.final_approval],
    ['Additional spending limit', `£${state.governance.additional_spend_gbp}`]
  ];
  document.querySelector('#state').replaceChildren(...rows.map(([name, value]) => {
    const group = document.createElement('div');
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = name;
    detail.textContent = value;
    group.append(term, detail);
    return group;
  }));
}).catch(() => {
  document.querySelector('#state-error').textContent = 'Project state is unavailable.';
});

readSnapshot('roadmap.json').then(roadmap => {
  renderRoadmap(roadmap.items);
  filter.addEventListener('change', () => renderRoadmap(roadmap.items));
  filter.disabled = false;
}).catch(() => {
  status.textContent = 'Roadmap is unavailable.';
});

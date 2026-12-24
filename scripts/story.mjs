/* The library list of the story page. The page renders the list itself too, so that its three views can switch. */
import { readFileSync, writeFileSync } from 'node:fs';
import { esc, linksOf } from './facts.mjs';

const at = new URL('../story/index.html', import.meta.url);

const tile = (node, { title, description }) => {
  const links = linksOf(node).map(({ href, label }, i) => `<a${href.includes('npmjs.com/') ? ' class="lk-npm"' : ''} href="${esc(href)}" target="_blank" rel="noreferrer" data-link-index="${i}">${esc(label)}</a>`).join('');
  return `<article class="lib" id="card-${node.id}" data-node-id="${node.id}" data-group="${node.group}">
  <details class="lib-details">
    <summary class="lib-summary">
      <svg class="lib-icon" viewBox="0 0 24 24" aria-hidden="true"></svg>
      <div class="lib-head">
        <div class="lib-name-row"><h5 class="lib-name">${esc(node.name)}</h5>${node.status ? `<span class="lib-status">${esc(node.status)}</span>` : ''}</div>
        <p class="lib-title">${esc(title)}</p>
      </div>
      <span class="lib-more"></span>
    </summary>
    <div class="lib-body">${node.packageName ? `<code class="lib-package">${esc(node.packageName)}</code>` : ''}<p class="lib-desc">${esc(description)}</p></div>
  </details>
  <nav class="lib-links" aria-label="${esc(node.name)} links">${links}</nav>
</article>`;
};

export function writeStory(data) {
  for (const [key, { hero }] of Object.entries(data.views)) {
    const line = hero.line.map(({ text }) => text).join(' ');
    if (line !== hero.title) throw new Error(`${key}: the film says "${line}", but the title is "${hero.title}"`);
  }
  const view = data.views[data.defaultView];
  let last = null;
  const list = data.groupOrder.map((key) => {
    const category = data.groupCategory?.[key] ?? null;
    const band = category && category !== last ? `<div class="libs-cat" data-category="${category}"><h3 class="libs-cat-title">${esc(view.categories[category].title)}</h3><p class="libs-cat-note">${esc(view.categories[category].note)}</p></div>\n` : '';
    last = category;
    const { title, note } = view.groups[key];
    return `${band}<section class="libs-group" data-group="${key}" aria-labelledby="group-${key}">
<header class="libs-group-head"><h4 class="libs-group-title" id="group-${key}" data-group-title="${key}">${esc(title)}</h4><p class="libs-group-note" data-group-note="${key}">${esc(note)}</p></header>
<div class="libs-grid">
${data.nodes.filter(({ group }) => group === key).map((node) => tile(node, node.views[data.defaultView])).join('\n')}
</div>
</section>`;
  }).join('\n');
  const html = readFileSync(at, 'utf8');
  const [start, end] = ['<!-- libraries:start -->', '<!-- libraries:end -->'];
  const [from, to] = [html.indexOf(start), html.indexOf(end)];
  if (from < 0 || to < 0) throw new Error('story/index.html has no place for the libraries');
  writeFileSync(at, `${html.slice(0, from + start.length)}\n${list}\n${html.slice(to)}`);
}

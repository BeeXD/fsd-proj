// generate-docs.js
// Usage: node generate-docs.js clg.postman_collection.json clg-docs.html

const fs = require('fs');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderRequest(req) {
  const name = req.name || '';
  const method = req.request?.method || '';
  const url = typeof req.request?.url === 'string'
    ? req.request.url
    : (req.request?.url?.raw || '');

  const description = req.request?.description || req.description || '';
  const headers = (req.request?.header || []).map(h => `${h.key}: ${h.value}`);
  const bodyMode = req.request?.body?.mode;
  let bodyContent = '';
  if (bodyMode === 'raw') bodyContent = req.request.body.raw || '';
  if (bodyMode === 'urlencoded')
    bodyContent = JSON.stringify(req.request.body.urlencoded, null, 2);
  if (bodyMode === 'formdata')
    bodyContent = JSON.stringify(req.request.body.formdata, null, 2);
  if (bodyMode === 'graphql')
    bodyContent = JSON.stringify(req.request.body.graphql, null, 2);
  if (bodyMode === 'file')
    bodyContent = JSON.stringify(req.request.body.file, null, 2);

  // Examples (saved examples appear in item.response in exported collection)
  const examples = Array.isArray(req.response) ? req.response : [];
  const exHtml = examples.map((ex, i) => {
    const exName = ex.name || `Example ${i + 1}`;
    const exStatus = `${ex.code || ''} ${ex.status || ''}`.trim();
    const exHeaders = (ex.header || []).map(h => `${h.key}: ${h.value}`).join('\n');
    const exBody = typeof ex.body === 'string' ? ex.body : JSON.stringify(ex.body, null, 2);
    return `
      <details>
        <summary>${escapeHtml(exName)} ${exStatus ? '(' + escapeHtml(exStatus) + ')' : ''}</summary>
        ${exHeaders ? `<pre><code>${escapeHtml(exHeaders)}</code></pre>` : ''}
        ${exBody ? `<pre><code>${escapeHtml(exBody)}</code></pre>` : ''}
      </details>`;
  }).join('\n');

  return `
  <section class="request">
    <h3>${escapeHtml(name)}</h3>
    <p><strong>${escapeHtml(method)}</strong> <code>${escapeHtml(url)}</code></p>
    ${description ? `<div class="desc">${description}</div>` : ''}
    ${headers.length ? `<h4>Headers</h4><pre><code>${escapeHtml(headers.join('\n'))}</code></pre>` : ''}
    ${bodyContent ? `<h4>Body (${escapeHtml(bodyMode)})</h4><pre><code>${escapeHtml(bodyContent)}</code></pre>` : ''}
    ${examples.length ? `<h4>Examples</h4>${exHtml}` : ''}
  </section>`;
}

function flattenItems(items = [], prefix = []) {
  const out = [];
  for (const item of items) {
    if (item.item && Array.isArray(item.item)) {
      out.push({ type: 'folder', name: item.name, path: [...prefix, item.name] });
      out.push(...flattenItems(item.item, [...prefix, item.name]));
    } else {
      out.push({ type: 'request', item, path: prefix });
    }
  }
  return out;
}

function renderTOC(flat) {
  const links = flat
    .filter(x => x.type === 'request')
    .map(x => {
      const id = (x.item._postman_id || x.item.name || Math.random().toString(36).slice(2))
        .replace(/\s+/g, '-');
      return `<li><a href="#${id}">${escapeHtml([...x.path, x.item.name].join(' / '))}</a></li>`;
    })
    .join('\n');
  return `<ul class="toc">${links}</ul>`;
}

function renderHTML(col) {
  const items = flattenItems(col.item);
  const sections = items
    .filter(x => x.type === 'request')
    .map(x => {
      const id = (x.item._postman_id || x.item.name).replace(/\s+/g, '-');
      return `<a id="${escapeHtml(id)}"></a>${renderRequest(x.item)}`;
    })
    .join('\n');

  const title = col.info?.name || 'Postman Collection';
  const desc = col.info?.description || '';

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} – API Docs</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; margin: 0; padding: 0; color: #111; }
    header { background: #0a6cff; color: #fff; padding: 24px; }
    header h1 { margin: 0 0 8px; font-size: 24px; }
    main { display: grid; grid-template-columns: 280px 1fr; gap: 24px; padding: 24px; }
    nav { position: sticky; top: 0; height: calc(100vh - 48px); overflow: auto; border-right: 1px solid #eee; padding-right: 12px; }
    .toc { list-style: none; padding: 0; margin: 0; }
    .toc li { margin: 8px 0; }
    .toc a { text-decoration: none; color: #0a6cff; }
    section.request { padding-bottom: 24px; border-bottom: 1px solid #eee; margin-bottom: 24px; }
    h3 { margin: 0 0 8px; }
    h4 { margin: 16px 0 8px; }
    .desc { background: #f8f9fb; padding: 12px; border-radius: 6px; white-space: pre-wrap; }
    pre { background: #f6f8fa; padding: 12px; border-radius: 6px; overflow: auto; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 13px; }
    details { margin: 8px 0; }
    summary { cursor: pointer; color: #333; }
    footer { color: #666; font-size: 12px; padding: 24px; border-top: 1px solid #eee; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(title)} – API Documentation</h1>
    ${desc ? `<div>${desc}</div>` : ''}
  </header>
  <main>
    <nav>
      <h3>Contents</h3>
      ${renderTOC(items)}
    </nav>
    <div>
      ${sections}
    </div>
  </main>
  <footer>
    Generated from Postman Collection JSON.
  </footer>
</body>
</html>`;
}

function main() {
  const [,, input, output] = process.argv;
  if (!input || !output) {
    console.error('Usage: node generate-docs.js <collection.json> <output.html>');
    process.exit(1);
  }
  const col = JSON.parse(fs.readFileSync(input, 'utf8'));
  const html = renderHTML(col);
  fs.writeFileSync(output, html, 'utf8');
  console.log(`Saved: ${output}`);
}

main();
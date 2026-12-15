// Post-build sanity check:  npm run build && npm run check
// Verifies every local href/src/srcset target exists in dist/, every #anchor has a matching id,
// every <img> has alt text, ids are unique, and each page has exactly one <h1>.
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const pages = { '/': 'index.html', '/menu/': 'menu/index.html', '/book/': 'book/index.html', '/404.html': '404.html' };
const problems = [];
const exists = (p) => access(p).then(() => true, () => false);

for (const [url, file] of Object.entries(pages)) {
  const html = await readFile(path.join(dist, file), 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) problems.push(`${url}: duplicate ids ${[...new Set(dup)].join(', ')}`);

  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${url}: expected 1 <h1>, found ${h1}`);

  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (/data-lb-img/.test(m[0])) continue; // lightbox image is filled in by script
    if (!/\salt="/.test(m[0])) problems.push(`${url}: <img> without alt: ${m[0].slice(0, 80)}`);
    if (!/\swidth="/.test(m[0]) || !/\sheight="/.test(m[0])) problems.push(`${url}: <img> without width/height: ${m[0].slice(0, 80)}`);
  }

  const refs = new Set();
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) refs.add(m[1]);
  for (const m of html.matchAll(/\s(?:srcset|imagesrcset)="([^"]+)"/g)) m[1].split(',').forEach((s) => refs.add(s.trim().split(/\s+/)[0]));
  for (const m of html.matchAll(/\sdata-full="([^"]+)"/g)) refs.add(m[1]);

  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(ref)) continue;
    const [p, hash] = ref.split('#');
    if (!p && hash) { if (!ids.includes(hash)) problems.push(`${url}: missing anchor #${hash}`); continue; }
    let target = path.join(dist, p);
    if (p.endsWith('/')) target = path.join(target, 'index.html');
    if (!(await exists(target))) { problems.push(`${url}: broken reference ${ref}`); continue; }
    if (hash) {
      const tHtml = await readFile(target, 'utf8');
      if (!new RegExp(`\\sid="${hash}"`).test(tHtml)) problems.push(`${url}: ${ref} -> anchor #${hash} not found on target page`);
    }
  }
  console.log(`✓ ${url}  (${refs.size} references, ${ids.length} ids)`);
}

if (problems.length) { console.error('\nProblems:\n - ' + problems.join('\n - ')); process.exit(1); }
console.log('\nAll checks passed.');

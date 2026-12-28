import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../docs/', import.meta.url));
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]);
assert.equal(ids.length, new Set(ids).size, 'IDs must be unique');
for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  const target = match[1];
  if (target.startsWith('#')) assert(ids.includes(target.slice(1)), `Missing anchor ${target}`);
  else if (target.startsWith('./')) assert((await stat(path.join(root, target))).isFile(), `Missing asset ${target}`);
  else assert(/^(https:\/\/|mailto:)/.test(target), `Unexpected URL ${target}`);
}
assert(html.startsWith('<!doctype html>\n<html lang="en">'));
assert(html.includes('https://matheusdepaula.github.io/lynvo-privacy/pt-br.html'));
assert.equal((html.match(/https:\/\/apps\.apple\.com\/br\/app\/lynvo-controle-financeiro\/id6769562583/g) || []).length, 3);
assert(!html.includes('play.google.com'), 'Keep Android coming soon until its public link is confirmed');
assert(!/cdn\.tailwindcss|@import|fonts\.googleapis/.test(html));
const sourceCSS = await readFile(new URL('../src/assets/style.css', import.meta.url), 'utf8');
const productionCSS = await readFile(path.join(root, 'assets/style.css'), 'utf8');
assert(productionCSS.length < sourceCSS.length, 'CSS must be compiled for production');
assert.equal(productionCSS.trim().split('\n').length, 1);
const structuredData = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1];
assert.equal(JSON.parse(structuredData).name, 'Lynvo');
assert((await readFile(path.join(root, 'sitemap.xml'), 'utf8')).includes('https://matheusdepaula.github.io/lynvo/'));
await stat(path.join(root, '.nojekyll'));
console.log('Static checks passed: subdirectory assets, anchors, links, metadata, production CSS and sitemap.');

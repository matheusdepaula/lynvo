import { mkdir, readdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(await readFile(path.join(root, 'config/site.json'), 'utf8'));

// Collapse CSS whitespace without changing strings, calc() expressions or custom properties.
// The checked-in stylesheet uses native CSS; no CDN or browser-time CSS compiler is needed.
function compileCSS(input) {
  let output = '', quote = '', pendingSpace = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quote) {
      output += c;
      if (c === '\\') output += input[++i] || '';
      else if (c === quote) quote = '';
      continue;
    }
    if (c === '/' && input[i + 1] === '*') {
      const end = input.indexOf('*/', i + 2);
      if (end < 0) throw new Error('Unclosed CSS comment');
      i = end + 1;
      continue;
    }
    if (/\s/.test(c)) { pendingSpace = true; continue; }
    if (pendingSpace && output && !/[{};>,]$/.test(output) && !/[{};>,]/.test(c)) output += ' ';
    pendingSpace = false;
    output += c;
    if (c === '"' || c === "'") quote = c;
  }
  return output.trim() + '\n';
}

async function compileDirectory(from, to) {
  await mkdir(to, { recursive: true });
  for (const file of await readdir(from, { withFileTypes: true })) {
    const source = path.join(from, file.name), destination = path.join(to, file.name);
    if (file.isDirectory()) await compileDirectory(source, destination);
    else if (file.name.endsWith('.css')) await writeFile(destination, compileCSS(await readFile(source, 'utf8')));
    else if (file.name === 'index.html') {
      let html = await readFile(source, 'utf8');
      if (config.searchConsoleVerification) {
        if (!/^[a-zA-Z0-9_-]+$/.test(config.searchConsoleVerification)) throw new Error('Invalid verification token');
        html = html.replace('<!-- SEARCH_CONSOLE_VERIFICATION -->', `<meta name="google-site-verification" content="${config.searchConsoleVerification}">`);
      }
      await writeFile(destination, html);
    } else await copyFile(source, destination);
  }
}

await compileDirectory(path.join(root, 'src'), path.join(root, 'docs'));
await writeFile(path.join(root, 'docs/.nojekyll'), '');
await writeFile(path.join(root, 'docs/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${config.url}</loc></url></urlset>\n`);
console.log('Built docs/ for /lynvo/ (static HTML, production CSS, local font and assets).');

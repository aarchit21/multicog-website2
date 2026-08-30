import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { parseHTML } from 'linkedom';
import { root } from './tooling.mjs';

const dist = path.join(root, 'dist');
const prefix = `/${(process.env.PRESENTATION_ROOT || 'multicog-website').replace(/^\/+|\/+$/g, '')}/`;
const errors = [];

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(target));
    else files.push(target);
  }
  return files;
}

function outputPath(urlPath) {
  if (!urlPath.startsWith(prefix)) return null;
  let target = path.join(dist, decodeURIComponent(urlPath.slice(prefix.length)));
  if (urlPath.endsWith('/')) target = path.join(target, 'index.html');
  return target;
}

const files = await walk(dist);
const htmlFiles = files.filter((file) => file.endsWith('.html'));
for (const design of ['design-1', 'design-2', 'design-3', 'design-4']) {
  const count = htmlFiles.filter((file) => file.includes(`${path.sep}${design}${path.sep}`)).length;
  if (count < 20) errors.push(`${design} generated only ${count} HTML pages`);
}

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const { document } = parseHTML(html);
  const relative = path.relative(dist, file).split(path.sep).join('/');
  const currentPath = `${prefix}${relative.replace(/index\.html$/, '')}`;
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
  const designMatch = relative.match(/^(design-[1-4])\//);
  if (designMatch && !canonical.includes(`${prefix}${designMatch[1]}/`)) errors.push(`${relative}: incorrect canonical URL`);
  if (designMatch && !document.querySelector('meta[name="robots"][content*="noindex"]')) errors.push(`${relative}: missing noindex`);
  const text = document.body?.textContent || '';
  for (const forbidden of ['grant amount', 'funding total', 'co-pi', 'completed project']) {
    if (text.toLowerCase().includes(forbidden)) errors.push(`${relative}: contains forbidden text "${forbidden}"`);
  }
  for (const element of document.querySelectorAll('a[href], img[src], script[src], link[href]')) {
    const attr = element.hasAttribute('href') ? 'href' : 'src';
    const value = element.getAttribute(attr);
    if (!value || /^(mailto:|tel:|data:|#)/.test(value)) continue;
    const resolved = new URL(value, `https://example.test${currentPath}`);
    if (resolved.origin !== 'https://example.test') continue;
    const target = outputPath(resolved.pathname);
    if (!target) {
      errors.push(`${relative}: internal URL escapes presentation prefix: ${value}`);
      continue;
    }
    try {
      const info = await stat(target);
      if (info.isDirectory()) errors.push(`${relative}: unresolved directory URL ${value}`);
    } catch {
      errors.push(`${relative}: missing target ${value}`);
    }
  }
}

if (errors.length) {
  console.error(errors.slice(0, 80).join('\n'));
  console.error(`${errors.length} static validation error(s)`);
  process.exit(1);
}
console.log(`Validated ${htmlFiles.length} HTML pages and their internal resources.`);

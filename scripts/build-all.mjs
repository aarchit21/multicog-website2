import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildCss, hugoBin, root, run } from './tooling.mjs';

const presentationRoot = `/${(process.env.PRESENTATION_ROOT || 'multicog-website').replace(/^\/+|\/+$/g, '')}/`;
const publicOrigin = (process.env.PUBLIC_ORIGIN || 'https://aarchit21.github.io').replace(/\/$/, '');
const dist = path.join(root, 'dist');
const designs = ['design-1', 'design-2', 'design-3', 'design-4'];

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await buildCss();
const presentationConfig = path.join(root, '.hugo_cache', 'presentation-root.yaml');
await mkdir(path.dirname(presentationConfig), { recursive: true });
await writeFile(presentationConfig, `params:\n  presentationRoot: "${presentationRoot}"\n`, 'utf8');

for (const design of designs) {
  const baseURL = `${publicOrigin}${presentationRoot}${design}/`;
  await run(hugoBin(), [
    '--gc', '--minify',
    '--config', `hugo.yaml,variants/${design}.yaml,${presentationConfig}`,
    '--cacheDir', path.join(root, '.hugo_cache'),
    '--baseURL', baseURL,
    '--destination', `dist/${design}`,
    '--cleanDestinationDir',
  ]);
}

const hubSource = await readFile(path.join(root, 'presentation', 'index.html'), 'utf8');
await writeFile(path.join(dist, 'index.html'), hubSource.replaceAll('__PRESENTATION_ROOT__', presentationRoot), 'utf8');
const assetsDir = path.join(dist, 'presentation-assets');
await mkdir(assetsDir, { recursive: true });
await cp(path.join(root, 'assets', 'css', 'tailwind.generated.css'), path.join(assetsDir, 'site.css'));
const screenshots = path.join(root, 'presentation', 'screenshots');
await cp(screenshots, path.join(assetsDir, 'screenshots'), { recursive: true, force: true });

console.log(`Built hub and four designs in ${dist}`);

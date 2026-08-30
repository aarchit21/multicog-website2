import path from 'node:path';
import { buildCss, hugoBin, root, run } from './tooling.mjs';

const design = process.argv[2] || 'design-4';
if (!/^design-[1-4]$/.test(design)) throw new Error('Use design-1, design-2, design-3, or design-4.');
await buildCss();
await run(hugoBin(), [
  'server', '--disableFastRender',
  '--config', `hugo.yaml,variants/${design}.yaml`,
  '--cacheDir', path.join(root, '.hugo_cache'),
  '--baseURL', `http://localhost:1313/multicog-website/${design}/`,
  '--appendPort=false',
]);

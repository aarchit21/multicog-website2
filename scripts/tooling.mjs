import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

export function hugoBin() {
  const configured = process.env.HUGO_BIN;
  if (configured) return configured;
  const local = path.join(root, '.tools', 'hugo', process.platform === 'win32' ? 'hugo.exe' : 'hugo');
  return existsSync(local) ? local : 'hugo';
}

export function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32' && /\.cmd$/i.test(command),
      ...options,
    });
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`${command} exited with code ${code}`)));
  });
}

export async function buildCss() {
  const npmCli = process.env.npm_execpath;
  if (npmCli) return run(process.execPath, [npmCli, 'run', 'build:css']);
  const bin = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss');
  return run(bin, ['-i', './assets/css/tailwind.css', '-o', './assets/css/tailwind.generated.css', '--minify']);
}

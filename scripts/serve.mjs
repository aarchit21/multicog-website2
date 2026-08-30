import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { root } from './tooling.mjs';

const mime = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.css', 'text/css; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'], ['.xml', 'application/xml; charset=utf-8'], ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.webp', 'image/webp'], ['.svg', 'image/svg+xml'], ['.ico', 'image/x-icon'],
]);

export function startServer({ port = 4173, quiet = false } = {}) {
  const prefix = `/${(process.env.PRESENTATION_ROOT || 'multicog-website').replace(/^\/+|\/+$/g, '')}/`;
  const dist = path.join(root, 'dist');
  const server = createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname === '/') {
      response.writeHead(302, { Location: prefix });
      response.end();
      return;
    }
    if (!url.pathname.startsWith(prefix)) {
      response.writeHead(404).end('Not found');
      return;
    }
    const relative = decodeURIComponent(url.pathname.slice(prefix.length));
    let target = path.resolve(dist, relative);
    if (!target.startsWith(path.resolve(dist))) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    if (existsSync(target) && statSync(target).isDirectory()) target = path.join(target, 'index.html');
    if (!existsSync(target) && !path.extname(target)) target = path.join(target, 'index.html');
    if (!existsSync(target) || statSync(target).isDirectory()) {
      response.writeHead(404).end('Not found');
      return;
    }
    response.writeHead(200, { 'Content-Type': mime.get(path.extname(target).toLowerCase()) || 'application/octet-stream' });
    createReadStream(target).pipe(response);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const actualPort = server.address().port;
      if (!quiet) console.log(`MultiCOG preview: http://localhost:${actualPort}${prefix}`);
      resolve({ server, port: actualPort, prefix });
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await startServer({ port: Number(process.env.PORT || 4173) });
}

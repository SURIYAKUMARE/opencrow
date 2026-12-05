import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { portalApi } from './api.mjs';

const root = resolve('dist');
const index = resolve(root, 'index.html');
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};

if (!existsSync(index)) throw new Error('Run npm run build before starting OpenCrow.');

createServer((request, response) => {
  void portalApi(request, response, () => {
    if (!['GET', 'HEAD'].includes(request.method)) return response.writeHead(405).end();
    let pathname;
    try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
    catch { return response.writeHead(400).end(); }
    if (pathname.includes(String.fromCharCode(0))) return response.writeHead(400).end();
    const candidate = resolve(root, '.' + pathname);
    if (candidate !== root && !candidate.startsWith(root + sep)) return response.writeHead(404).end();
    const file = existsSync(candidate) && statSync(candidate).isFile() ? candidate : extname(pathname) ? null : index;
    if (!file) return response.writeHead(404).end();
    response.writeHead(200, {
      'Content-Type': mime[extname(file)] ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': file === index ? 'no-cache' : 'public, max-age=3600',
    });
    if (request.method === 'HEAD') return response.end();
    createReadStream(file).on('error', () => response.destroy()).pipe(response);
  });
}).listen(Number(process.env.PORT || 4173), process.env.HOST || '127.0.0.1');

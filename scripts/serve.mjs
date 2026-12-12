import http from 'node:http';
import { createReadStream, watch } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { build } from './build.mjs';
import { ROOT } from './catalogue.mjs';

const directory = path.join(ROOT, 'dist');
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.mp4': 'video/mp4' };

await build();
const server = http.createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed');
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://preview.local').pathname);
    if (pathname.includes('\0') || pathname.includes('\\') || pathname.split('/').some(part => part.startsWith('.') && part !== '.')) throw new Error('Unsafe path');
    let file = path.resolve(directory, `.${pathname}`);
    if (file !== directory && !file.startsWith(`${directory}${path.sep}`)) throw new Error('Unsafe path');
    let information = await stat(file);
    if (information.isDirectory()) {
      file = path.join(file, 'index.html');
      information = await stat(file);
    }
    if (!information.isFile()) throw new Error('Not a file');
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Content-Length': information.size, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
  }
});
server.listen(port, host, () => console.log(`Design directory preview: http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`));

let timer;
let building = false;
let pending = false;
async function rebuild() {
  if (building) { pending = true; return; }
  building = true;
  try {
    await build();
    console.log('Rebuilt. Refresh your browser to see changes.');
  } catch (error) {
    console.error(`Rebuild failed; last successful build retained: ${error.message}`);
  } finally {
    building = false;
    if (pending) { pending = false; void rebuild(); }
  }
}
const watchers = ['src', 'data', 'public', 'docs', 'guide'].map(name => watch(path.join(ROOT, name), { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(rebuild, 120);
}));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  clearTimeout(timer);
  watchers.forEach(watcher => watcher.close());
  server.close(() => process.exit(0));
});

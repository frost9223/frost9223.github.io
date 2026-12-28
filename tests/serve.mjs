import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const types = {
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2',
};
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';

createServer(async (req, res) => {
  const resource = req.url.split('?')[0];
  const path = resource === '/' ? '/index.html' : resource;
  const allowed = /^\/(?:index\.html|404\.html|robots\.txt|sitemap\.xml|work\/[a-z-]+\.html|assets\/(?:images\/|fonts\/)?[a-z\d-]+\.[a-z\d]+)$/;
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const type = types[extname(path)];
    if (!allowed.test(path) || !type) throw new Error('Unknown path');
    const bytes = await readFile(join(root, path));
    res.writeHead(200, {
      'Content-Type': type, 'Content-Length': bytes.length,
      'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store',
    }).end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    const page = await readFile(join(root, '404.html')).catch(() => 'Page not found');
    res.writeHead(404, { 'Content-Type': types['.html'] }).end(page);
  }
}).listen(port, host, () => console.log('Serving portfolio at http://' + host + ':' + port));

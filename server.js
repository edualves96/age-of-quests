// Tiny static server for playing locally: npm start
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4310;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
};

const send = (res, status, file, body) => {
  res.writeHead(status, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  res.end(body);
};

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(ROOT, path.endsWith('/') ? path + 'index.html' : path));
    if (!file.startsWith(ROOT + sep)) throw new Error('outside root');
    if ((await stat(file)).isDirectory()) { // /pt is /pt/, as on GitHub Pages
      res.writeHead(301, { Location: `${path}/` });
      return res.end();
    }
    send(res, 200, file, await readFile(file));
  } catch {
    send(res, 404, '404.html', await readFile(join(ROOT, '404.html')));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Game With Knowledge: http://localhost:${PORT}`));

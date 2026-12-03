// serve.ts — serves game/ on http://localhost:8080 for local play-testing.
// Node 22 stdlib only; resolves its own directory from import.meta.url.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'game');
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer(async (req, res) => {
  try {
    const raw = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
    const rel = normalize(raw).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]/, '') || 'index.html';
    const file = join(root, rel);
    if (!file.startsWith(root)) throw new Error('outside root');
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('not found');
  }
});

server.listen(8080, () => console.log('Candy Rush GP at http://localhost:8080'));

// Keep the process alive on purpose: this file is a dev server, not a build.
process.on('SIGINT', () => {
  server.close(() => process.exit(0));
});

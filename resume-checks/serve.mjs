// Small static server for local runs and CI. It serves the published page at /resume/,
// the same path as on GitHub Pages. Nothing else in the repository can be read through it,
// and only this computer can connect to it.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = normalize(fileURLToPath(new URL('..', import.meta.url)));
const published = join(root, 'resume') + sep;
const host = '127.0.0.1';
const port = Number(process.env.PORT ?? 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

createServer(async (request, response) => {
  try {
    let path = decodeURIComponent(new URL(request.url, `http://${host}`).pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(root, path));
    const hidden = file.slice(root.length).split(sep).some((part) => part.startsWith('.'));
    if (hidden || !file.startsWith(published)) throw new Error('not a published file');
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' });
    response.end('Not found');
  }
}).listen(port, host, () => console.log(`Serving ${published} on http://${host}:${port}/resume/`));

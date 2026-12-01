// A tiny static server for Saltwind Castaway's game/ folder (Node 22,
// standard library only): `node serve.ts` serves game/ on
// http://localhost:8080. Development convenience, not a public server.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const saltRoot = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const saltArgs = process.argv.slice(2);
const portFlag = saltArgs.indexOf('--port');
const wanted = portFlag === -1 ? 8080 : Number(saltArgs[portFlag + 1]);
const saltPort = Number.isInteger(wanted) && wanted > 0 && wanted < 65536 ? wanted : 8080;

const SALT_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  let saltPath = '/';
  try { saltPath = decodeURIComponent(url.pathname); } catch (caughtErr) { response.writeHead(400).end('bad request'); return; }
  if (saltPath.endsWith('/')) saltPath += 'index.html';
  const file = resolve(join(saltRoot, normalize(saltPath)));
  if (file !== saltRoot && file.startsWith(saltRoot + sep) === false) { response.writeHead(403).end('forbidden'); return; }
  let size = 0;
  try {
    const stats = statSync(file);
    if (stats.isFile() === false) throw new Error('not a file');
    size = stats.size;
  } catch (caughtErr) { response.writeHead(404).end('not found'); return; }
  response.writeHead(200, {
    'content-type': SALT_MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'content-length': size,
    'cache-control': 'no-store',
  });
  createReadStream(file).pipe(response);
}).listen(saltPort, '127.0.0.1', () => {
  console.log('game/ is on http://localhost:' + saltPort);
});

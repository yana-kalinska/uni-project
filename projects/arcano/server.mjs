import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { parseEnv } from 'node:util';
import { reservation } from '../../api/arcano-reservations.mjs';

const arcanoPath = '/projects/arcano/';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png'
};

const server = createServer(async (request, response) => {
  const url = URL.parse(request.url, 'http://localhost');
  if (!url) return response.writeHead(400).end();
  const { pathname } = url;
  if (pathname === '/api/arcano-reservations') {
    let localEnv = {};
    try {
      localEnv = parseEnv(await readFile(new URL('./.env', import.meta.url), 'utf8'));
    } catch (error) {
      if (error.code !== 'ENOENT') console.error('Could not read the Arcano .env file.');
    }
    return reservation(request, response, { ...localEnv, ...process.env });
  }

  if (pathname === arcanoPath.slice(0, -1)) {
    return response.writeHead(308, { Location: arcanoPath }).end();
  }
  const file = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
  const type = types[extname(file)];
  const publicFile = /^\/(?:index\.html|shared\/css\/[\w-]+\.css|projects\/(?:arcano|pisito|still-forms)\/(?:[\w-]+\/)*[\w-]+\.[\w.]+)$/.test(file);
  if (!['GET', 'HEAD'].includes(request.method) || !publicFile || !type) {
    return response.writeHead(404).end();
  }

  try {
    const data = await readFile(new URL(`../..${file}`, import.meta.url));
    response.writeHead(200, {
      'Content-Type': type,
      'Content-Length': data.length,
      'X-Content-Type-Options': 'nosniff'
    }).end(request.method === 'HEAD' ? undefined : data);
  } catch {
    response.writeHead(404).end();
  }
});

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT ?? 8000);
server.listen(port, host, () => {
  console.log(`Arcano is available at http://${host}:${server.address().port}${arcanoPath}`);
});
